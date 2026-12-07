import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

export default function DocumentPreviewModal({ fileName, blob, onClose }) {
  const [documentView, setDocumentView] = useState({ kind: 'loading', text: 'Preparing preview…' });

  useEffect(() => {
    let active = true;
    let objectUrl = null;

    async function preparePreview() {
      const extension = fileName.split('.').pop()?.toLowerCase();
      if (extension === 'pdf') {
        objectUrl = URL.createObjectURL(blob);
        if (active) setDocumentView({ kind: 'pdf', url: objectUrl });
        return;
      }

      if (['png', 'jpg', 'jpeg', 'gif', 'webp'].includes(extension)) {
        objectUrl = URL.createObjectURL(blob);
        if (active) setDocumentView({ kind: 'image', url: objectUrl });
        return;
      }

      if (extension === 'txt' || extension === 'csv') {
        try {
          const text = await blob.text();
          if (active) setDocumentView({ kind: 'text', text: text || 'This file is empty.' });
        } catch {
          if (active) setDocumentView({ kind: 'text', text: 'This text file could not be previewed. Download the original file to view it.' });
        }
        return;
      }

      if (['doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx'].includes(extension)) {
        try {
          const { OfficeParser } = await import('officeparser');
          const ast = await OfficeParser.parseOffice(
            new Uint8Array(await blob.arrayBuffer()),
            { fileType: extension },
          );
          const { value } = await ast.to('text');
          if (active) {
            setDocumentView({
              kind: 'text',
              text: value || 'No readable text was found in this document.',
            });
          }
        } catch {
          if (active) setDocumentView({
            kind: 'text',
            text: 'This document could not be previewed. Download the original file to view it.',
          });
        }
        return;
      }

      if (active) setDocumentView({
        kind: 'text',
        text: 'This older file format cannot be previewed in the browser. Download the original file to view it.',
      });
    }

    preparePreview();
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [blob, fileName]);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return createPortal(
    <div
      role="presentation"
      onMouseDown={event => {
        if (event.target === event.currentTarget) onClose();
      }}
      style={{ position: 'fixed', inset: 0, zIndex: 10000, display: 'grid', placeItems: 'center', padding: 16, background: 'rgba(15, 23, 42, 0.72)' }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={'File preview: ' + fileName}
        style={{ display: 'flex', flexDirection: 'column', width: 'min(100%, 1100px)', height: 'min(92vh, 900px)', overflow: 'hidden', borderRadius: 16, background: '#fff', boxShadow: '0 24px 70px rgba(0,0,0,.3)' }}
      >
        <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '14px 18px', borderBottom: '1px solid #e2e8f0' }}>
          <h2 style={{ flex: 1, minWidth: 0, margin: 0, overflow: 'hidden', color: '#0f172a', fontSize: 16, textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{fileName}</h2>
          <button
            type="button"
            onClick={onClose}
            style={{ flexShrink: 0, padding: '9px 13px', border: '1px solid #e2e8f0', borderRadius: 9, background: '#fff', color: '#2563eb', fontWeight: 700, cursor: 'pointer' }}
          >
            Close preview
          </button>
        </header>
        {documentView.kind === 'pdf' ? (
          <iframe
            title={'Preview of ' + fileName}
            src={documentView.url + '#toolbar=0&navpanes=0&view=FitH'}
            style={{ width: '100%', flex: 1, minHeight: 0, border: 0, background: '#f1f5f9' }}
          />
        ) : documentView.kind === 'image' ? (
          <div style={{ display: 'grid', flex: 1, minHeight: 0, placeItems: 'center', overflow: 'auto', padding: 16, background: '#f1f5f9' }}>
            <img src={documentView.url} alt={fileName} style={{ display: 'block', maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
          </div>
        ) : (
          <pre style={{ flex: 1, overflow: 'auto', margin: 0, padding: 24, color: '#1e293b', font: '14px/1.65 ui-monospace, SFMono-Regular, Consolas, monospace', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
            {documentView.text}
          </pre>
        )}
      </section>
    </div>,
    document.body,
  );
}
