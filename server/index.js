import express from 'express';
import cors from 'cors';
import nodemailer from 'nodemailer';
import path from 'path';
import { existsSync } from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(cors());
app.use(express.json({ limit: '200mb' }));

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

app.post('/api/email/test', async (req, res) => {
  const { host, port, secure, user, pass } = req.body || {};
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
});

app.post('/api/email/send', async (req, res) => {
  const { smtp, from, to, subject, text, attachments } = req.body || {};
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
});

const PORT = process.env.PORT || 3001;

const distDir = path.join(__dirname, '..', 'client', 'dist');
if (existsSync(path.join(distDir, 'index.html'))) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
  console.log('Serving frontend from', distDir);
}

app.listen(PORT, () => {
  console.log(`PDF Split Mail server listening on http://localhost:${PORT}`);
});
