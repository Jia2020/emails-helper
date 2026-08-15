import { useEffect, useRef, useState } from 'react';
import { renderPageToCanvas } from '../pdfUtils';

function PageThumb({ pdfjsDoc, pageNumber, maxWidth = 200 }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    renderPageToCanvas(pdfjsDoc, pageNumber, canvasRef.current, maxWidth).catch(() => {});
  }, [pdfjsDoc, pageNumber, maxWidth]);
  return <canvas ref={canvasRef} className="page-canvas" />;
}

function PreviewModal({ pdfjsDoc, page, pageName, pdfName, onPageNameChange, onPdfNameChange, onDownload, onClose }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    renderPageToCanvas(pdfjsDoc, page.index + 1, canvasRef.current, 760).catch(() => {});
  }, [pdfjsDoc, page.index]);

  return (
    <div className="modal-mask" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>第 {page.index + 1} 页预览</h3>
          <div className="modal-actions">
            <button className="btn small" onClick={onDownload}>下载本页 PDF</button>
            <button className="ghost-btn" onClick={onClose}>关闭</button>
          </div>
        </div>
        <div className="modal-body">
          <div className="preview-canvas-wrap">
            <canvas ref={canvasRef} className="preview-canvas" />
          </div>
          <div className="preview-fields">
            <label className="field">
              <span>页面名称</span>
              <input
                type="text"
                value={pageName || ''}
                placeholder={`第 ${page.index + 1} 页`}
                onChange={(e) => onPageNameChange(e.target.value)}
              />
            </label>
            <label className="field">
              <span>PDF 名称</span>
              <input
                type="text"
                value={pdfName || ''}
                placeholder="文档名称"
                onChange={(e) => onPdfNameChange(e.target.value)}
              />
            </label>
            <p className="hint">页面名称与 PDF 名称会用于生成新 PDF 的文件名。</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function BatchNameModal({ pages, pageNames, onSet, onApplyAll, onClose }) {
  const [all, setAll] = useState('');

  return (
    <div className="modal-mask" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>批量修改页面名称</h3>
          <button className="ghost-btn" onClick={onClose}>关闭</button>
        </div>
        <div className="modal-body batch-name-body">
          <div className="batch-all">
            <input
              type="text"
              value={all}
              placeholder="输入统一名称，例如：合同"
              onChange={(e) => setAll(e.target.value)}
            />
            <button
              className="btn primary"
              disabled={!all.trim()}
              onClick={() => { onApplyAll(all.trim()); setAll(''); }}
            >
              应用到全部页面
            </button>
          </div>
          <div className="batch-list">
            {pages.map((p) => (
              <div key={p.index} className="batch-row">
                <span className="batch-idx">第 {p.index + 1} 页</span>
                <input
                  type="text"
                  value={pageNames[p.index] || ''}
                  placeholder={`第 ${p.index + 1} 页`}
                  onChange={(e) => onSet(p.index, e.target.value)}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PageGrid({
  doc,
  onFile,
  selected,
  onToggleSelect,
  onSelectAll,
  onDragPage,
  pageNames,
  onPageNameChange,
  pdfName,
  onPdfNameChange,
  onDownloadSelected,
  onDownloadPage,
  onApplyAllNames,
}) {
  const [dragOver, setDragOver] = useState(false);
  const [previewIndex, setPreviewIndex] = useState(null);
  const [showBatch, setShowBatch] = useState(false);
  const fileRef = useRef(null);

  function handleFiles(files) {
    const list = files ? [...files] : [];
    const pdfs = list.filter((f) => /\.pdf$/i.test(f.name));
    if (pdfs.length) onFile(pdfs);
    else if (list.length) alert('请选择 PDF 文件');
  }

  if (!doc) {
    return (
      <div className="card">
        <div className="card-head">
          <span className="step-badge">2</span>
          <div>
            <h2>上传 PDF</h2>
            <p className="muted">支持一次选择多个 PDF，将自动合并成一份新 PDF 再拆分成每一页</p>
          </div>
        </div>
        <div
          className={`dropzone ${dragOver ? 'over' : ''}`}
          onClick={() => fileRef.current && fileRef.current.click()}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files); }}
        >
          <input
            ref={fileRef}
            type="file"
            accept="application/pdf,.pdf"
            multiple
            hidden
            onChange={(e) => handleFiles(e.target.files)}
          />
          <div className="dz-icon">PDF</div>
          <p><strong>拖拽一个或多个 PDF 到这里</strong> 或点击选择文件</p>
          <p className="muted">多个 PDF 会按选择顺序合并成一份新文档</p>
        </div>
      </div>
    );
  }

  const allSelected = selected.size === doc.pages.length;

  return (
    <div className="card">
      <div className="card-head">
        <span className="step-badge">2</span>
        <div>
          <h2>已拆分的页面</h2>
          <p className="muted">{pdfName || doc.name} · 共 {doc.pages.length} 页</p>
        </div>
        <div className="head-actions">
          <button className="ghost-btn" onClick={() => setShowBatch(true)}>批量命名</button>
          <button
            className="ghost-btn"
            disabled={selected.size === 0}
            onClick={onDownloadSelected}
            title="下载勾选页面合成的 PDF"
          >
            下载选中页
          </button>
          <button className="ghost-btn" onClick={onSelectAll}>{allSelected ? '取消全选' : '全选'}</button>
          <button className="ghost-btn" onClick={() => fileRef.current && fileRef.current.click()}>更换文件</button>
          <input ref={fileRef} type="file" accept="application/pdf,.pdf" multiple hidden onChange={(e) => handleFiles(e.target.files)} />
        </div>
      </div>
      <p className="hint">点击页面放大预览并改名；勾选多页后可拖拽分配或直接下载合成 PDF。</p>
      <div className="page-grid">
        {doc.pages.map((p) => (
          <div
            key={p.index}
            className={`page-card ${selected.has(p.index) ? 'sel' : ''}`}
            draggable
            onDragStart={(e) => onDragPage(e, selected.has(p.index) ? [...selected] : [p.index])}
            onClick={() => setPreviewIndex(p.index)}
            title="点击放大预览 / 拖拽分配"
          >
            <label className="page-check" onClick={(e) => e.stopPropagation()}>
              <input
                type="checkbox"
                checked={selected.has(p.index)}
                onChange={() => onToggleSelect(p.index)}
              />
            </label>
            <PageThumb pdfjsDoc={doc.pdfjsDoc} pageNumber={p.index + 1} />
            <div className="page-meta">
              <span title={pageNames[p.index] || ''}>{pageNames[p.index] || `第 ${p.index + 1} 页`}</span>
              {selected.has(p.index) && <span className="pill ok">已选</span>}
            </div>
          </div>
        ))}
      </div>

      {previewIndex !== null && (
        <PreviewModal
          pdfjsDoc={doc.pdfjsDoc}
          page={doc.pages[previewIndex]}
          pageName={pageNames[previewIndex]}
          pdfName={pdfName}
          onPageNameChange={(v) => onPageNameChange(previewIndex, v)}
          onPdfNameChange={onPdfNameChange}
          onDownload={() => onDownloadPage(previewIndex)}
          onClose={() => setPreviewIndex(null)}
        />
      )}

      {showBatch && (
        <BatchNameModal
          pages={doc.pages}
          pageNames={pageNames}
          onSet={onPageNameChange}
          onApplyAll={onApplyAllNames}
          onClose={() => setShowBatch(false)}
        />
      )}
    </div>
  );
}
