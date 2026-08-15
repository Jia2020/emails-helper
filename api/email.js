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
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, message: 'Method not allowed' });
    return;
  }

  const { action, ...body } = req.body || {};

  try {
    if (action === 'test') {
      const { host, port, secure, user, pass } = body;
      if (!host || !port || !user || !pass) {
        return res.status(400).json({ ok: false, message: '请填写完整的 SMTP 配置' });
      }
      const transporter = buildTransporter({ host, port, secure, user, pass });
      await transporter.verify();
      transporter.close();
      res.json({ ok: true, message: '连接成功，邮箱登录有效' });
    } else if (action === 'send') {
      const { smtp, from, to, subject, text, attachments } = body;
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
      const transporter = buildTransporter(smtp);
      await transporter.sendMail(mail);
      transporter.close();
      res.json({ ok: true, message: `已成功发送到 ${to.email}` });
    } else {
      res.status(400).json({ ok: false, message: '未知的操作' });
    }
  } catch (err) {
    res.json({ ok: false, message: `错误：${err.message}` });
  }
}
