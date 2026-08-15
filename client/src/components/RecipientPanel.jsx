import { useState } from 'react';
import { formatSize } from '../pdfUtils';

function RecipientCard({
  recipient,
  assignedPages,
  pdf,
  status,
  generating,
  onDropPages,
  onRemovePage,
  onRemoveRecipient,
  onGenerate,
  onRemovePdf,
  onSend,
  onDropPdf,
  onUpdate,
  defaultSubject,
  defaultBody,
}) {
  const [overPage, setOverPage] = useState(false);
  const [overSend, setOverSend] = useState(false);

  return (
    <div className="recipient-card">
      <div className="rc-head">
        <div className="avatar">{recipient.name ? recipient.name[0].toUpperCase() : '?'}</div>
        <div className="rc-id">
          <strong>{recipient.name}</strong>
          <span className="muted">{recipient.email}</span>
        </div>
        <button className="ghost-btn rc-del" onClick={onRemoveRecipient} title="删除收件人">删除</button>
      </div>

      <div
        className={`drop-zone ${overPage ? 'over' : ''} ${assignedPages.length ? 'filled' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setOverPage(true); }}
        onDragLeave={() => setOverPage(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOverPage(false);
          try {
            const idx = JSON.parse(e.dataTransfer.getData('application/x-pdf-pages'));
            onDropPages(idx);
          } catch (_) {}
        }}
      >
        {assignedPages.length === 0 ? (
          <p className="muted dz-tip">拖拽页面到此处</p>
        ) : (
          <div className="assigned">
            {assignedPages.map((pi) => (
              <span key={pi} className="chip">
                第 {pi + 1} 页
                <button className="chip-x" onClick={() => onRemovePage(pi)}>×</button>
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="rc-actions">
        <button
          className="btn"
          disabled={assignedPages.length === 0 || generating}
          onClick={onGenerate}
        >
          {generating ? '生成中…' : '生成新 PDF'}
        </button>
      </div>

      {pdf && (
        <div className="pdf-chip" draggable onDragStart={(e) => e.dataTransfer.setData('application/x-pdf-file', pdf.id)}>
          <div className="pdf-icon">PDF</div>
          <div className="pdf-info">
            <strong>{pdf.filename}</strong>
            <span className="muted">{pdf.pageCount} 页 · {formatSize(pdf.size)}</span>
          </div>
          <div className="pdf-actions">
            <a className="ghost-btn" href={pdf.blobUrl} download={pdf.filename} title="下载预览">查看</a>
            <button className="ghost-btn" onClick={onRemovePdf}>移除</button>
          </div>
        </div>
      )}

      <div className="mail-fields">
        <label className="field">
          <span>邮件主题（留空用全局默认）</span>
          <input
            type="text"
            value={recipient.subject || ''}
            placeholder={defaultSubject || 'PDF 文件'}
            onChange={(e) => onUpdate({ subject: e.target.value })}
          />
        </label>
        <label className="field">
          <span>邮件内容（留空用全局默认）</span>
          <textarea
            rows="2"
            value={recipient.body || ''}
            placeholder={defaultBody || '您好，附件是发给您的 PDF 文件，请查收。'}
            onChange={(e) => onUpdate({ body: e.target.value })}
          />
        </label>
      </div>

      <div
        className={`send-zone ${overSend ? 'over' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setOverSend(true); }}
        onDragLeave={() => setOverSend(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOverSend(false);
          try {
            const id = e.dataTransfer.getData('application/x-pdf-file');
            if (id) onDropPdf(id);
          } catch (_) {}
        }}
      >
        {status === 'sending' ? (
          <span className="status sending">正在发送…</span>
        ) : status === 'success' ? (
          <span className="status ok">已发送 ✓</span>
        ) : status && status.startsWith('err:') ? (
          <span className="status err">{status.slice(4)}</span>
        ) : (
          <p className="muted dz-tip">拖拽 PDF 到此处发送邮件</p>
        )}
        <button className="btn primary small" disabled={!pdf || status === 'sending'} onClick={onSend}>
          发送邮件
        </button>
      </div>
    </div>
  );
}

export default function RecipientPanel({
  recipients,
  assignments,
  pdfs,
  statuses,
  generating,
  onAddRecipient,
  onRemoveRecipient,
  onDropPages,
  onRemovePage,
  onGenerate,
  onRemovePdf,
  onSend,
  onDropPdf,
  onSendAll,
  onUpdateRecipient,
  defaultSubject,
  defaultBody,
  savedRecipients,
  onRemoveSaved,
  onUseSaved,
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [err, setErr] = useState('');
  const [save, setSave] = useState(true);

  function submit() {
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErr('请输入有效的邮箱地址');
      return;
    }
    onAddRecipient(name.trim(), email.trim(), save);
    setName('');
    setEmail('');
    setErr('');
  }

  const canSendAll = recipients.some((r) => pdfs[r.id]);

  return (
    <div className="card">
      <div className="card-head">
        <span className="step-badge">3</span>
        <div>
          <h2>收件人</h2>
          <p className="muted">添加多个收件人，把页面拖拽分配给每个人，生成 PDF 后发送</p>
        </div>
        {recipients.length > 0 && (
          <button className="btn primary" disabled={!canSendAll} onClick={onSendAll}>
            全部发送
          </button>
        )}
      </div>

      <div className="add-recipient">
        <input
          type="text"
          placeholder="收件人姓名（可选）"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          type="email"
          placeholder="收件人邮箱"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
        />
        <button className="btn primary" onClick={submit}>添加收件人</button>
      </div>
      <label className="check-field save-check">
        <input
          type="checkbox"
          checked={save}
          onChange={(e) => setSave(e.target.checked)}
        />
        <span>同时保存为常用收件人，下次直接点击使用</span>
      </label>
      {err && <p className="err-text">{err}</p>}

      {savedRecipients.length > 0 && (
        <div className="saved-recipients">
          <p className="saved-title">常用收件人（点击快速添加）</p>
          <div className="saved-list">
            {savedRecipients.map((r) => (
              <span
                key={r.id}
                className="saved-chip"
                onClick={() => onUseSaved(r)}
                title={`点击添加 ${r.name || r.email}`}
              >
                <span className="saved-name">{r.name || r.email.split('@')[0]}</span>
                <span className="saved-mail">{r.email}</span>
                <button
                  className="chip-x"
                  onClick={(e) => { e.stopPropagation(); onRemoveSaved(r.id); }}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      {recipients.length === 0 ? (
        <div className="empty-tip">
          <p>还没有收件人</p>
          <p className="muted">在上方添加第一个收件人，然后开始分配页面</p>
        </div>
      ) : (
        <div className="recipient-grid">
          {recipients.map((r) => (
            <RecipientCard
              key={r.id}
              recipient={r}
              assignedPages={assignments[r.id] || []}
              pdf={pdfs[r.id] || null}
              status={statuses[r.id]}
              generating={generating.has(r.id)}
              onDropPages={(idx) => onDropPages(r.id, idx)}
              onRemovePage={(pi) => onRemovePage(r.id, pi)}
              onGenerate={() => onGenerate(r.id)}
              onRemovePdf={() => onRemovePdf(r.id)}
              onSend={() => pdfs[r.id] && onSend(r.id, pdfs[r.id].id)}
              onDropPdf={(pdfId) => onDropPdf(r.id, pdfId)}
              onRemoveRecipient={() => onRemoveRecipient(r.id)}
              onUpdate={(patch) => onUpdateRecipient(r.id, patch)}
              defaultSubject={defaultSubject}
              defaultBody={defaultBody}
            />
          ))}
        </div>
      )}
    </div>
  );
}
