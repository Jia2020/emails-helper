const API = '/api';
const EMAILJS_ENDPOINT = 'https://api.emailjs.com/api/v1.0/email/send';

async function post(path, body) {
  const res = await fetch(API + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return res.json();
}

export function testEmail(cfg) {
  return post('/email', { action: 'test', ...cfg });
}

export function sendEmail(payload) {
  return post('/email', { action: 'send', ...payload });
}

export async function emailjsSend({ serviceId, publicKey, templateId, params, attachments = [] }) {
  const form = new FormData();
  form.append('service_id', serviceId);
  form.append('template_id', templateId);
  form.append('user_id', publicKey);
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') form.append(k, String(v));
  }
  attachments.forEach((a, i) => {
    const field = i === 0 ? 'attachment' : `attachment_${i + 1}`;
    form.append(field, a.file, a.filename);
  });
  const res = await fetch(EMAILJS_ENDPOINT, { method: 'POST', body: form });
  if (!res.ok) {
    let msg = `HTTP ${res.status}`;
    try {
      const text = await res.text();
      if (text) msg = text.slice(0, 300);
    } catch (_) {}
    return { ok: false, message: msg };
  }
  return { ok: true, message: '发送成功' };
}
