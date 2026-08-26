import nodemailer from 'nodemailer';

function buildTransporter(cfg) {
  return nodemailer.createTransport({
    host: cfg.host,
    port: Number(cfg.port),
    secure: Boolean(cfg.secure),
    auth: {
      user: cfg.user,
      pass: cfg.pass,
    },
  });
}

export default async function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, message: 'Method not allowed' });
  }

  const { action, host, port, secure, user, pass, smtp, from, to, subject, text, attachments } = req.body || {};

  try {
    if (action === 'test') {
      // Test SMTP connection
      if (!host || !port || !user || !pass) {
        return res.status(400).json({ ok: false, message: '请填写完整的 SMTP 配置' });
      }

      let transporter;
      try {
        transporter = buildTransporter({ host, port, secure, user, pass });
        await transporter.verify();
        res.json({ ok: true, message: '连接成功，邮箱登录有效' });
      } catch (err) {
        res.json({ ok: false, message: `连接失败：${err.message}` });
      } finally {
        if (transporter) transporter.close();
      }
    } else if (action === 'send') {
      // Send email with attachment
      if (!smtp || !from || !to) {
        return res.status(400).json({ ok: false, message: '缺少发信配置' });
      }

      const mail = {
        from: from.name ? `"${from.name}" <${from.email}>` : from.email,
        to: to.name ? `"${to.name}" <${to.email}>` : to.email,
        subject: subject || '',
        text: text || '',
      };

      if (Array.isArray(attachments) && attachments.length) {
        mail.attachments = attachments.map((a) => ({
          filename: a.filename,
          contentType: a.contentType || 'application/pdf',
          content: Buffer.from(a.content, 'base64'),
        }));
      }

      let transporter;
      try {
        transporter = buildTransporter(smtp);
        await transporter.sendMail(mail);
        res.json({ ok: true, message: `已成功发送到 ${to.email}` });
      } catch (err) {
        res.json({ ok: false, message: `发送失败：${err.message}` });
      } finally {
        if (transporter) transporter.close();
      }
    } else {
      res.status(400).json({ ok: false, message: '未知的 action' });
    }
  } catch (error) {
    console.error('Email API error:', error);
    res.status(500).json({ ok: false, message: '服务器错误' });
  }
}
