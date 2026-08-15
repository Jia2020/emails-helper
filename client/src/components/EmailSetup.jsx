import { useState } from 'react';

export const PROVIDERS = {
  gmail: { name: 'Gmail', host: 'smtp.gmail.com', port: 465, secure: true, hint: '需使用「应用专用密码」，而非邮箱登录密码' },
  outlook: { name: 'Outlook / Office365', host: 'smtp.office365.com', port: 587, secure: false, hint: '需开启邮箱的 SMTP 发信权限' },
  yahoo: { name: 'Yahoo 邮箱', host: 'smtp.mail.yahoo.com', port: 465, secure: true, hint: '需开启两步验证，并使用「应用专用密码」作为密码' },
  qq: { name: 'QQ 邮箱', host: 'smtp.qq.com', port: 465, secure: true, hint: '需在 QQ 邮箱设置中开启 SMTP 服务，使用「授权码」作为密码' },
  '163': { name: '163 邮箱', host: 'smtp.163.com', port: 465, secure: true, hint: '需开启 SMTP 服务，使用「客户端授权码」作为密码' },
  aliyun: { name: '阿里企业邮箱', host: 'smtp.qiye.aliyun.com', port: 465, secure: true, hint: '使用企业邮箱账号密码' },
  custom: { name: '自定义 SMTP', host: '', port: 465, secure: true, hint: '自行填写 SMTP 服务器' },
};

function SmtpForm({ config, onChange }) {
  const [provider, setProvider] = useState(config.provider || 'gmail');
  const [showPass, setShowPass] = useState(false);

  function selectProvider(key) {
    setProvider(key);
    const p = PROVIDERS[key];
    onChange({ ...config, provider: key, host: p.host, port: p.port, secure: p.secure });
  }

  return (
    <div className="form-grid">
      <label className="field span2">
        <span>邮箱服务商</span>
        <select value={provider} onChange={(e) => selectProvider(e.target.value)}>
          {Object.entries(PROVIDERS).map(([k, p]) => (
            <option key={k} value={k}>{p.name}</option>
          ))}
        </select>
      </label>

      <label className="field">
        <span>发件人姓名（可选）</span>
        <input
          type="text"
          value={config.fromName || ''}
          placeholder="你的名字"
          onChange={(e) => onChange({ ...config, fromName: e.target.value })}
        />
      </label>

      <label className="field">
        <span>邮箱地址</span>
        <input
          type="email"
          value={config.user || ''}
          placeholder="you@example.com"
          onChange={(e) => onChange({ ...config, user: e.target.value })}
        />
      </label>

      <label className="field">
        <span>密码 / 授权码</span>
        <div className="pass-wrap">
          <input
            type={showPass ? 'text' : 'password'}
            value={config.pass || ''}
            placeholder="••••••••"
            onChange={(e) => onChange({ ...config, pass: e.target.value })}
          />
          <button type="button" className="ghost-btn" onClick={() => setShowPass((s) => !s)}>
            {showPass ? '隐藏' : '显示'}
          </button>
        </div>
      </label>

      <label className="field">
        <span>SMTP 服务器</span>
        <input
          type="text"
          value={config.host || ''}
          placeholder="smtp.example.com"
          onChange={(e) => onChange({ ...config, host: e.target.value })}
        />
      </label>

      <label className="field">
        <span>端口</span>
        <input
          type="number"
          value={config.port || 465}
          onChange={(e) => onChange({ ...config, port: Number(e.target.value) })}
        />
      </label>

      <label className="check-field span2">
        <input
          type="checkbox"
          checked={!!config.secure}
          onChange={(e) => onChange({ ...config, secure: e.target.checked })}
        />
        <span>使用 SSL / TLS 安全连接</span>
      </label>

      {PROVIDERS[provider].hint && (
        <p className="hint" style={{ gridColumn: 'span 2' }}>提示：{PROVIDERS[provider].hint}</p>
      )}
    </div>
  );
}

function EmailjsForm({ config, onChange }) {
  return (
    <div className="form-grid">
      <label className="field span2">
        <span>发件人姓名（可选）</span>
        <input
          type="text"
          value={config.fromName || ''}
          placeholder="你的名字"
          onChange={(e) => onChange({ ...config, fromName: e.target.value })}
        />
      </label>

      <label className="field">
        <span>Service ID</span>
        <input
          type="text"
          value={config.emailjsServiceId || ''}
          placeholder="service_xxxxxxx"
          onChange={(e) => onChange({ ...config, emailjsServiceId: e.target.value })}
        />
      </label>

      <label className="field">
        <span>Public Key</span>
        <input
          type="text"
          value={config.emailjsPublicKey || ''}
          placeholder="xxxxxxxxxxxxxxxx"
          onChange={(e) => onChange({ ...config, emailjsPublicKey: e.target.value })}
        />
      </label>

      <label className="field">
        <span>Template ID</span>
        <input
          type="text"
          value={config.emailjsTemplateId || ''}
          placeholder="template_xxxxxxx"
          onChange={(e) => onChange({ ...config, emailjsTemplateId: e.target.value })}
        />
      </label>

      <label className="field">
        <span>测试接收邮箱（测试连接用）</span>
        <input
          type="email"
          value={config.emailjsTestEmail || ''}
          placeholder="test@example.com"
          onChange={(e) => onChange({ ...config, emailjsTestEmail: e.target.value })}
        />
      </label>

      <p className="hint" style={{ gridColumn: 'span 2', margin: 0 }}>
        说明：在 emailjs.com 免费注册并绑定你的邮箱服务后，在 Email 模板中定义变量
        <code> to_email</code>、<code> from_name</code>、<code> subject</code>、<code> message</code>，
        收件人 / 主题 / 正文会自动填充，PDF 附件会自动附带。
      </p>
    </div>
  );
}

export default function EmailSetup({ config, onChange, connected, testing, result, onTest }) {
  const mode = config.mode || 'smtp';
  const emailjsReady = Boolean(config.emailjsServiceId && config.emailjsPublicKey && config.emailjsTemplateId);
  const smtpReady = Boolean(config.host && config.port && config.user && config.pass);

  return (
    <div className="card">
      <div className="card-head">
        <span className="step-badge">1</span>
        <div>
          <h2>邮箱设置</h2>
          <p className="muted">
            {mode === 'smtp'
              ? '先登录你的邮箱账号，用于发送邮件'
              : '使用 EmailJS 发送邮件，浏览器直连，线上也能正常发送'}
          </p>
        </div>
        {connected && <span className="pill ok">已连接</span>}
      </div>

      <div className="mode-tabs">
        <button
          className={`mode-tab ${mode === 'smtp' ? 'active' : ''}`}
          onClick={() => onChange({ ...config, mode: 'smtp' })}
        >
          SMTP 直连
        </button>
        <button
          className={`mode-tab ${mode === 'emailjs' ? 'active' : ''}`}
          onClick={() => onChange({ ...config, mode: 'emailjs' })}
        >
          EmailJS（线上可用）
        </button>
      </div>

      {mode === 'smtp' ? <SmtpForm config={config} onChange={onChange} /> : <EmailjsForm config={config} onChange={onChange} />}

      <div className="form-grid">
        <label className="field span2">
          <span>邮件主题（发送时的默认主题）</span>
          <input
            type="text"
            value={config.subject || ''}
            placeholder="PDF 文件"
            onChange={(e) => onChange({ ...config, subject: e.target.value })}
          />
        </label>
        <label className="field span2">
          <span>邮件正文（发送时的默认正文）</span>
          <textarea
            rows="2"
            value={config.body || ''}
            placeholder="您好，附件是发给您的 PDF 文件，请查收。"
            onChange={(e) => onChange({ ...config, body: e.target.value })}
          />
        </label>
      </div>

      <div className="row-between">
        <button
          className="btn primary"
          disabled={testing || (mode === 'smtp' ? !smtpReady : !emailjsReady)}
          onClick={onTest}
        >
          {testing ? '正在测试…' : '测试连接'}
        </button>
        {result && <span className={`result ${result.ok ? 'ok' : 'err'}`}>{result.message}</span>}
      </div>

      <p className="hint">
        {mode === 'smtp'
          ? '邮箱密码仅保存在当前浏览器本地，用于直接连接你的 SMTP 服务器。线上部署后容器无外网，SMTP 直连无法使用，请改用 EmailJS 通道。'
          : 'EmailJS 的密钥仅保存在当前浏览器本地，发送请求由你的浏览器直接发出。'}
      </p>
    </div>
  );
}
