import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLibrary } from '@strapi/helper-plugin';

const stripHtml = (html) =>
  String(html || '')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const escapeAttr = (str) =>
  String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

function cleanPastedHtml(rawHtml) {
  if (!rawHtml) return '';
  const doc = new DOMParser().parseFromString(rawHtml, 'text/html');
  const ALLOWED = new Set([
    'P', 'BR', 'H1', 'H2', 'H3', 'H4', 'STRONG', 'B', 'EM', 'I', 'U', 'S',
    'UL', 'OL', 'LI', 'BLOCKQUOTE', 'A', 'HR', 'IMG', 'FIGURE', 'FIGCAPTION',
  ]);

  const walk = (node) => {
    if (node.nodeType === 3) {
      return document.createTextNode(node.textContent);
    }
    if (node.nodeType !== 1) return null;

    const tag = node.tagName.toUpperCase();
    if (['SCRIPT', 'STYLE', 'META', 'LINK', 'XML', 'O:P'].includes(tag)) return null;

    // Google Docs wraps pasted content in <b style="font-weight:normal">
    if (tag === 'B' && /^normal|400$/i.test(node.style?.fontWeight || '')) {
      const frag = document.createDocumentFragment();
      node.childNodes.forEach((c) => {
        const cleaned = walk(c);
        if (cleaned) frag.appendChild(cleaned);
      });
      return frag;
    }

    if (!ALLOWED.has(tag)) {
      const isBlock = ['DIV', 'SECTION', 'ARTICLE', 'HEADER', 'FOOTER'].includes(tag);
      const container = isBlock ? document.createElement('p') : document.createDocumentFragment();
      node.childNodes.forEach((c) => {
        const cleaned = walk(c);
        if (cleaned) container.appendChild(cleaned);
      });
      if (isBlock && !container.textContent.trim() && !container.querySelector('img')) return null;
      return container;
    }

    const outTag = tag === 'H1' ? 'h2' : tag === 'B' ? 'strong' : tag === 'I' ? 'em' : tag.toLowerCase();
    const el = document.createElement(outTag);

    if (outTag === 'a') {
      const href = node.getAttribute('href') || '';
      if (href && !/^javascript:/i.test(href)) {
        el.setAttribute('href', href);
        if (/^https?:/i.test(href)) {
          el.setAttribute('target', '_blank');
          el.setAttribute('rel', 'noopener noreferrer');
        }
      }
    } else if (outTag === 'img') {
      const src = node.getAttribute('src') || '';
      if (!src) return null;
      el.setAttribute('src', src);
      el.setAttribute('alt', node.getAttribute('alt') || '');
    }

    node.childNodes.forEach((c) => {
      const cleaned = walk(c);
      if (cleaned) el.appendChild(cleaned);
    });
    return el;
  };

  const wrapper = document.createElement('div');
  doc.body.childNodes.forEach((c) => {
    const cleaned = walk(c);
    if (cleaned) wrapper.appendChild(cleaned);
  });
  return wrapper.innerHTML;
}

const WordPressEditor = ({
  attribute,
  description,
  disabled,
  error,
  intlLabel,
  name,
  onChange,
  required,
  value,
}) => {
  const { components } = useLibrary();
  const MediaLibDialog = components?.['media-library'];

  const [mode, setMode] = useState('visual');
  const [fullscreen, setFullscreen] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('https://');
  const [linkNewTab, setLinkNewTab] = useState(true);
  const [activeBlock, setActiveBlock] = useState('p');
  const [activeMarks, setActiveMarks] = useState({
    bold: false,
    italic: false,
    underline: false,
    strike: false,
    ul: false,
    ol: false,
    link: false,
  });

  const editorRef = useRef(null);
  const savedRangeRef = useRef(null);
  const lastEmittedRef = useRef(value || '');

  const label = intlLabel?.defaultMessage || name || 'Content';
  const htmlValue = value || '';

  useEffect(() => {
    try {
      document.execCommand('defaultParagraphSeparator', false, 'p');
    } catch (e) {}
  }, []);

  useEffect(() => {
    if (mode !== 'visual' || !editorRef.current) return;
    if (htmlValue !== lastEmittedRef.current || editorRef.current.innerHTML !== htmlValue) {
      if (document.activeElement !== editorRef.current) {
        editorRef.current.innerHTML = htmlValue;
        lastEmittedRef.current = htmlValue;
      }
    }
  }, [htmlValue, mode]);

  const emitChange = (nextHtml) => {
    lastEmittedRef.current = nextHtml;
    onChange({
      target: {
        name,
        value: nextHtml,
        type: attribute?.type || 'richtext',
      },
    });
  };

  const handleVisualInput = () => {
    if (!editorRef.current) return;
    emitChange(editorRef.current.innerHTML);
  };

  const saveSelection = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && editorRef.current?.contains(sel.anchorNode)) {
      savedRangeRef.current = sel.getRangeAt(0).cloneRange();
    }
  };

  const restoreSelection = () => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    const sel = window.getSelection();
    if (!sel) return;
    if (savedRangeRef.current && editorRef.current.contains(savedRangeRef.current.commonAncestorContainer)) {
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);
    } else {
      const range = document.createRange();
      range.selectNodeContents(editorRef.current);
      range.collapse(false);
      sel.removeAllRanges();
      sel.addRange(range);
      savedRangeRef.current = range;
    }
  };

  const detectToolbarState = () => {
    try {
      const val = (document.queryCommandValue('formatBlock') || '').toLowerCase().replace(/[<>]/g, '');
      setActiveBlock(['h2', 'h3', 'h4', 'blockquote', 'p'].includes(val) ? val : 'p');

      const sel = window.getSelection();
      let anchorEl = sel?.anchorNode;
      if (anchorEl && anchorEl.nodeType === 3) anchorEl = anchorEl.parentElement;
      const inLink = Boolean(anchorEl && anchorEl.closest?.('a'));

      setActiveMarks({
        bold: document.queryCommandState('bold'),
        italic: document.queryCommandState('italic'),
        underline: document.queryCommandState('underline'),
        strike: document.queryCommandState('strikeThrough'),
        ul: document.queryCommandState('insertUnorderedList'),
        ol: document.queryCommandState('insertOrderedList'),
        link: inLink,
      });
    } catch (e) {}
  };

  const exec = (cmd, arg = null) => {
    if (disabled || mode !== 'visual') return;
    restoreSelection();
    document.execCommand('defaultParagraphSeparator', false, 'p');
    document.execCommand(cmd, false, arg);
    saveSelection();
    handleVisualInput();
    detectToolbarState();
  };

  const applyBlockFormat = (tag) => {
    if (disabled || mode !== 'visual') return;
    restoreSelection();
    document.execCommand('defaultParagraphSeparator', false, 'p');
    const targetTag = activeBlock === tag && tag !== 'p' ? 'p' : tag;
    document.execCommand('formatBlock', false, `<${targetTag}>`);
    setActiveBlock(targetTag);
    saveSelection();
    handleVisualInput();
    detectToolbarState();
  };

  const insertHtmlAtCursor = (snippet) => {
    if (mode !== 'visual' || !editorRef.current) {
      emitChange((htmlValue || '') + '\n' + snippet);
      return;
    }
    restoreSelection();
    document.execCommand('insertHTML', false, snippet);
    saveSelection();
    handleVisualInput();
    detectToolbarState();
  };

  const handleMediaSelect = (assets) => {
    setMediaOpen(false);
    if (!Array.isArray(assets) || !assets.length) return;
    const htmlBlocks = assets
      .map((asset) => {
        const rawUrl = asset?.url || '';
        if (!rawUrl) return '';
        const alt = escapeAttr(asset?.alternativeText || asset?.name || '');
        const caption = asset?.caption ? `<figcaption>${escapeAttr(asset.caption)}</figcaption>` : '';
        return `<figure class="wp-media"><img src="${escapeAttr(rawUrl)}" alt="${alt}" />${caption}</figure><p><br/></p>`;
      })
      .filter(Boolean)
      .join('\n');
    if (htmlBlocks) {
      insertHtmlAtCursor(htmlBlocks);
    }
  };

  const openLinkBar = () => {
    if (disabled || mode !== 'visual') return;
    saveSelection();
    const sel = window.getSelection();
    let anchorEl = sel?.anchorNode;
    if (anchorEl && anchorEl.nodeType === 3) anchorEl = anchorEl.parentElement;
    const existingAnchor = anchorEl?.closest?.('a');
    setLinkUrl(existingAnchor?.getAttribute('href') || 'https://');
    setLinkNewTab(existingAnchor ? existingAnchor.getAttribute('target') === '_blank' : true);
    setLinkOpen(true);
  };

  const applyLink = () => {
    const cleanUrl = linkUrl.trim();
    setLinkOpen(false);
    if (!cleanUrl || cleanUrl === 'https://') return;
    restoreSelection();
    const sel = window.getSelection();
    let anchorEl = sel?.anchorNode;
    if (anchorEl && anchorEl.nodeType === 3) anchorEl = anchorEl.parentElement;
    const existingAnchor = anchorEl?.closest?.('a');
    if (existingAnchor) {
      existingAnchor.setAttribute('href', cleanUrl);
      if (linkNewTab) {
        existingAnchor.setAttribute('target', '_blank');
        existingAnchor.setAttribute('rel', 'noopener noreferrer');
      } else {
        existingAnchor.removeAttribute('target');
        existingAnchor.removeAttribute('rel');
      }
      handleVisualInput();
      detectToolbarState();
      return;
    }
    const selectedText = sel && !sel.isCollapsed ? sel.toString() : cleanUrl;
    const targetAttr = linkNewTab ? ' target="_blank" rel="noopener noreferrer"' : '';
    document.execCommand(
      'insertHTML',
      false,
      `<a href="${escapeAttr(cleanUrl)}"${targetAttr}>${escapeAttr(selectedText)}</a>`
    );
    handleVisualInput();
    detectToolbarState();
  };

  const removeLink = () => {
    setLinkOpen(false);
    exec('unlink');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      // Exit blockquote cleanly on Enter when current line inside quote is empty
      const sel = window.getSelection();
      let node = sel?.anchorNode;
      if (node && node.nodeType === 3) node = node.parentElement;
      const quote = node?.closest?.('blockquote');
      if (quote && !(node.textContent || '').trim()) {
        e.preventDefault();
        document.execCommand('formatBlock', false, '<p>');
        handleVisualInput();
        detectToolbarState();
      }
    }
  };

  const handlePaste = (e) => {
    if (disabled || mode !== 'visual') return;
    const html = e.clipboardData?.getData('text/html');
    if (html) {
      e.preventDefault();
      const cleaned = cleanPastedHtml(html);
      if (cleaned) {
        document.execCommand('insertHTML', false, cleaned);
        handleVisualInput();
        detectToolbarState();
      }
    }
  };

  const stats = useMemo(() => {
    const text = stripHtml(htmlValue);
    const words = text ? text.split(/\s+/).filter(Boolean).length : 0;
    const h2Count = (htmlValue.match(/<h2[\s>]/gi) || []).length;
    const mins = words ? Math.max(1, Math.round(words / 200)) : 0;
    return { words, h2Count, mins };
  }, [htmlValue]);

  const switchMode = (nextMode) => {
    if (nextMode === mode) return;
    if (nextMode === 'visual') {
      setMode('visual');
      setTimeout(() => {
        if (editorRef.current) {
          editorRef.current.innerHTML = value || '';
          lastEmittedRef.current = value || '';
        }
      }, 0);
    } else {
      if (editorRef.current) {
        emitChange(editorRef.current.innerHTML);
      }
      setMode('html');
    }
  };

  return (
    <div className={`wp-editor-wrap ${fullscreen ? 'wp-fullscreen' : ''}`} data-testid="wordpress-editor">
      <style>{`
        .wp-editor-wrap {
          width: 100%;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        }
        .wp-editor-wrap.wp-fullscreen {
          position: fixed;
          inset: 16px;
          z-index: 950;
          display: flex;
          flex-direction: column;
          background: #ffffff;
          padding: 16px;
          border-radius: 8px;
          box-shadow: 0 24px 60px rgba(0, 0, 0, 0.35);
        }
        .wp-editor-wrap.wp-fullscreen .wp-editor-shell {
          flex: 1;
          display: flex;
          flex-direction: column;
          min-height: 0;
        }
        .wp-editor-wrap.wp-fullscreen .wp-canvas,
        .wp-editor-wrap.wp-fullscreen .wp-html-area {
          flex: 1;
          max-height: none;
        }
        .wp-editor-label-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 6px;
        }
        .wp-editor-label {
          font-size: 0.75rem;
          font-weight: 600;
          color: #32324d;
        }
        .wp-editor-shell {
          border: 1px solid #dcdce4;
          border-radius: 6px;
          background: #ffffff;
          overflow: hidden;
          box-shadow: 0 1px 3px rgba(33, 33, 52, 0.06);
        }
        .wp-editor-shell:focus-within {
          border-color: #4945ff;
          box-shadow: 0 0 0 2px rgba(73, 69, 255, 0.16);
        }
        .wp-editor-topbar {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding: 8px 12px;
          background: #f6f6f9;
          border-bottom: 1px solid #dcdce4;
        }
        .wp-toolbar-group {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 4px;
        }
        .wp-toolbar-sep {
          width: 1px;
          height: 20px;
          background: #dcdce4;
          margin: 0 4px;
        }
        .wp-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
          min-width: 30px;
          height: 30px;
          padding: 0 8px;
          border: 1px solid transparent;
          border-radius: 4px;
          background: transparent;
          color: #32324d;
          font-size: 12.5px;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.15s, border-color 0.15s, color 0.15s;
        }
        .wp-btn:hover:not(:disabled) {
          background: #ffffff;
          border-color: #dcdce4;
          color: #4945ff;
        }
        .wp-btn.is-active {
          background: #f0f0ff;
          border-color: #b8b7ff;
          color: #4945ff;
        }
        .wp-btn-media {
          background: #ffffff;
          border: 1px solid #c0c0cf;
          color: #272740;
          padding: 0 10px;
        }
        .wp-btn-media:hover:not(:disabled) {
          border-color: #4945ff;
          color: #4945ff;
        }
        .wp-mode-tabs {
          display: inline-flex;
          border: 1px solid #dcdce4;
          border-radius: 4px;
          overflow: hidden;
          background: #ffffff;
        }
        .wp-mode-tab {
          padding: 5px 11px;
          font-size: 12px;
          font-weight: 600;
          border: none;
          background: transparent;
          color: #666687;
          cursor: pointer;
        }
        .wp-mode-tab.active {
          background: #4945ff;
          color: #ffffff;
        }
        .wp-link-bar {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 8px;
          padding: 8px 12px;
          background: #f0f0ff;
          border-bottom: 1px solid #dcdce4;
        }
        .wp-link-input {
          flex: 1 1 240px;
          height: 30px;
          padding: 0 10px;
          border: 1px solid #c0c0cf;
          border-radius: 4px;
          font-size: 13px;
          background: #ffffff;
          color: #212134;
        }
        .wp-link-apply {
          height: 30px;
          padding: 0 12px;
          border: none;
          border-radius: 4px;
          background: #4945ff;
          color: #ffffff;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }
        .wp-canvas {
          min-height: 440px;
          max-height: 660px;
          overflow-y: auto;
          padding: 24px 28px;
          outline: none;
          color: #26231e;
          font-size: 15.5px;
          line-height: 1.75;
          background: #ffffff;
        }
        .wp-canvas:empty::before {
          content: attr(data-placeholder);
          color: #8e8ea9;
          pointer-events: none;
        }
        .wp-canvas h2 {
          font-family: Georgia, "Times New Roman", serif;
          font-size: 26px;
          font-weight: 400;
          line-height: 1.25;
          color: #111111;
          margin: 26px 0 12px;
        }
        .wp-canvas h2:first-child { margin-top: 0; }
        .wp-canvas h3 {
          font-family: Georgia, "Times New Roman", serif;
          font-size: 20px;
          font-weight: 500;
          line-height: 1.3;
          color: #1f1c17;
          margin: 20px 0 10px;
        }
        .wp-canvas h4 {
          font-size: 16px;
          font-weight: 700;
          color: #1f1c17;
          margin: 16px 0 8px;
        }
        .wp-canvas p {
          margin: 0 0 14px;
        }
        .wp-canvas ul, .wp-canvas ol {
          margin: 0 0 16px;
          padding-left: 24px;
        }
        .wp-canvas ul { list-style: disc; }
        .wp-canvas ol { list-style: decimal; }
        .wp-canvas li { margin-bottom: 6px; }
        .wp-canvas blockquote {
          margin: 18px 0;
          padding: 8px 16px;
          border-left: 3px solid #4945ff;
          background: #f8f8fc;
          font-style: italic;
          color: #4a4236;
        }
        .wp-canvas a {
          color: #4945ff;
          text-decoration: underline;
        }
        .wp-canvas hr {
          border: none;
          border-top: 1px solid #dcdce4;
          margin: 22px 0;
        }
        .wp-canvas figure, .wp-canvas img {
          max-width: 100%;
          border-radius: 4px;
        }
        .wp-canvas figure {
          margin: 18px 0;
        }
        .wp-canvas figcaption {
          font-size: 12px;
          color: #666687;
          margin-top: 6px;
          text-align: center;
        }
        .wp-html-area {
          width: 100%;
          min-height: 440px;
          padding: 18px 20px;
          border: none;
          outline: none;
          resize: vertical;
          font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
          font-size: 13px;
          line-height: 1.6;
          background: #fbfbfd;
          color: #212134;
          box-sizing: border-box;
        }
        .wp-statusbar {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 7px 14px;
          background: #f6f6f9;
          border-top: 1px solid #dcdce4;
          font-size: 11.5px;
          color: #666687;
        }
        .wp-tip {
          color: #4945ff;
          font-weight: 500;
        }
        [data-theme="dark"] .wp-editor-wrap.wp-fullscreen { background: #212134; }
        [data-theme="dark"] .wp-editor-label { color: #ffffff; }
        [data-theme="dark"] .wp-editor-shell { background: #212134; border-color: #32324d; }
        [data-theme="dark"] .wp-editor-topbar,
        [data-theme="dark"] .wp-statusbar { background: #181826; border-color: #32324d; color: #a5a5ba; }
        [data-theme="dark"] .wp-btn-media,
        [data-theme="dark"] .wp-mode-tabs { background: #212134; border-color: #32324d; color: #ffffff; }
        [data-theme="dark"] .wp-btn { color: #eaeaef; }
        [data-theme="dark"] .wp-btn:hover:not(:disabled) { background: #32324d; border-color: #4a4a6a; color: #b8b7ff; }
        [data-theme="dark"] .wp-btn.is-active { background: #2e2e5c; border-color: #7b79ff; color: #ffffff; }
        [data-theme="dark"] .wp-canvas { background: #212134; color: #eaeaef; }
        [data-theme="dark"] .wp-canvas h2,
        [data-theme="dark"] .wp-canvas h3,
        [data-theme="dark"] .wp-canvas h4 { color: #ffffff; }
        [data-theme="dark"] .wp-canvas blockquote { background: #181826; color: #c0c0cf; }
        [data-theme="dark"] .wp-html-area { background: #181826; color: #eaeaef; }
      `}</style>

      <div className="wp-editor-label-row">
        <label className="wp-editor-label">
          {label}
          {required ? ' *' : ''}
        </label>
        {description?.defaultMessage && (
          <span style={{ fontSize: '0.72rem', color: '#666687' }}>{description.defaultMessage}</span>
        )}
      </div>

      <div className="wp-editor-shell">
        <div className="wp-editor-topbar">
          <div className="wp-toolbar-group">
            {MediaLibDialog && (
              <button
                type="button"
                className="wp-btn wp-btn-media"
                disabled={disabled}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  saveSelection();
                  setMediaOpen(true);
                }}
              >
                + Add Media
              </button>
            )}

            <span className="wp-toolbar-sep" />

            <button
              type="button"
              title="Normal Paragraph"
              className={`wp-btn ${activeBlock === 'p' ? 'is-active' : ''}`}
              disabled={disabled || mode !== 'visual'}
              onMouseDown={(e) => { e.preventDefault(); saveSelection(); applyBlockFormat('p'); }}
            >
              P
            </button>
            <button
              type="button"
              title="Heading 2 (builds Table of Contents)"
              className={`wp-btn ${activeBlock === 'h2' ? 'is-active' : ''}`}
              disabled={disabled || mode !== 'visual'}
              onMouseDown={(e) => { e.preventDefault(); saveSelection(); applyBlockFormat('h2'); }}
            >
              H2
            </button>
            <button
              type="button"
              title="Heading 3 (Subheading)"
              className={`wp-btn ${activeBlock === 'h3' ? 'is-active' : ''}`}
              disabled={disabled || mode !== 'visual'}
              onMouseDown={(e) => { e.preventDefault(); saveSelection(); applyBlockFormat('h3'); }}
            >
              H3
            </button>
            <button
              type="button"
              title="Blockquote"
              className={`wp-btn ${activeBlock === 'blockquote' ? 'is-active' : ''}`}
              disabled={disabled || mode !== 'visual'}
              onMouseDown={(e) => { e.preventDefault(); saveSelection(); applyBlockFormat('blockquote'); }}
            >
              “ Quote
            </button>

            <span className="wp-toolbar-sep" />

            <button type="button" title="Bold (Ctrl+B)" className={`wp-btn ${activeMarks.bold ? 'is-active' : ''}`} disabled={disabled || mode !== 'visual'} onMouseDown={(e) => { e.preventDefault(); saveSelection(); exec('bold'); }}>
              <strong>B</strong>
            </button>
            <button type="button" title="Italic (Ctrl+I)" className={`wp-btn ${activeMarks.italic ? 'is-active' : ''}`} disabled={disabled || mode !== 'visual'} onMouseDown={(e) => { e.preventDefault(); saveSelection(); exec('italic'); }}>
              <em>I</em>
            </button>
            <button type="button" title="Underline (Ctrl+U)" className={`wp-btn ${activeMarks.underline ? 'is-active' : ''}`} disabled={disabled || mode !== 'visual'} onMouseDown={(e) => { e.preventDefault(); saveSelection(); exec('underline'); }}>
              <u>U</u>
            </button>
            <button type="button" title="Strikethrough" className={`wp-btn ${activeMarks.strike ? 'is-active' : ''}`} disabled={disabled || mode !== 'visual'} onMouseDown={(e) => { e.preventDefault(); saveSelection(); exec('strikeThrough'); }}>
              <s>S</s>
            </button>

            <span className="wp-toolbar-sep" />

            <button type="button" title="Bulleted list" className={`wp-btn ${activeMarks.ul ? 'is-active' : ''}`} disabled={disabled || mode !== 'visual'} onMouseDown={(e) => { e.preventDefault(); saveSelection(); exec('insertUnorderedList'); }}>
              • List
            </button>
            <button type="button" title="Numbered list" className={`wp-btn ${activeMarks.ol ? 'is-active' : ''}`} disabled={disabled || mode !== 'visual'} onMouseDown={(e) => { e.preventDefault(); saveSelection(); exec('insertOrderedList'); }}>
              1. List
            </button>

            <span className="wp-toolbar-sep" />

            <button type="button" title="Insert or edit link" className={`wp-btn ${activeMarks.link ? 'is-active' : ''}`} disabled={disabled || mode !== 'visual'} onMouseDown={(e) => { e.preventDefault(); openLinkBar(); }}>
              Link
            </button>
            <button type="button" title="Divider line" className="wp-btn" disabled={disabled || mode !== 'visual'} onMouseDown={(e) => { e.preventDefault(); saveSelection(); exec('insertHorizontalRule'); }}>
              ―
            </button>
            <button type="button" title="Clear formatting" className="wp-btn" disabled={disabled || mode !== 'visual'} onMouseDown={(e) => { e.preventDefault(); saveSelection(); exec('removeFormat'); }}>
              Clear
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              className="wp-btn"
              title="Toggle fullscreen writing mode"
              onClick={() => setFullscreen((f) => !f)}
            >
              {fullscreen ? 'Exit Focus' : 'Focus Mode'}
            </button>

            <div className="wp-mode-tabs">
              <button
                type="button"
                className={`wp-mode-tab ${mode === 'visual' ? 'active' : ''}`}
                onClick={() => switchMode('visual')}
              >
                Visual
              </button>
              <button
                type="button"
                className={`wp-mode-tab ${mode === 'html' ? 'active' : ''}`}
                onClick={() => switchMode('html')}
              >
                HTML
              </button>
            </div>
          </div>
        </div>

        {linkOpen && (
          <div className="wp-link-bar">
            <input
              type="url"
              className="wp-link-input"
              placeholder="Paste URL (e.g. https://...)"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  applyLink();
                }
              }}
              autoFocus
            />
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#32324d' }}>
              <input
                type="checkbox"
                checked={linkNewTab}
                onChange={(e) => setLinkNewTab(e.target.checked)}
              />
              New tab
            </label>
            <button type="button" className="wp-link-apply" onClick={applyLink}>
              Apply Link
            </button>
            {activeMarks.link && (
              <button type="button" className="wp-btn" onClick={removeLink}>
                Remove Link
              </button>
            )}
            <button type="button" className="wp-btn" onClick={() => setLinkOpen(false)}>
              Cancel
            </button>
          </div>
        )}

        {mode === 'visual' ? (
          <div
            ref={editorRef}
            className="wp-canvas"
            contentEditable={!disabled}
            suppressContentEditableWarning
            data-placeholder="Start writing your post here (or paste cleanly from Word / Google Docs)... Click H2 for section headings that auto-build the article Table of Contents, and + Add Media to insert images."
            onInput={handleVisualInput}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            onKeyUp={() => {
              saveSelection();
              detectToolbarState();
            }}
            onMouseUp={() => {
              saveSelection();
              detectToolbarState();
            }}
          />
        ) : (
          <textarea
            className="wp-html-area"
            value={htmlValue}
            disabled={disabled}
            onChange={(e) => emitChange(e.target.value)}
            placeholder="<h2>Section Heading</h2><p>Write or paste HTML here...</p>"
          />
        )}

        <div className="wp-statusbar">
          <span>
            Words: <strong>{stats.words}</strong> · Read time: <strong>{stats.mins ? `~${stats.mins} min read` : '0 min'}</strong> · TOC Headings (H2): <strong>{stats.h2Count}</strong>
          </span>
          <span className="wp-tip">Supports clean paste from Docs/Word · H2 builds Table of Contents</span>
        </div>
      </div>

      {error && (
        <div style={{ color: '#d02b20', fontSize: '0.75rem', marginTop: 4 }}>{error}</div>
      )}

      {mediaOpen && MediaLibDialog && (
        <MediaLibDialog
          allowedTypes={['images']}
          onClose={() => setMediaOpen(false)}
          onSelectAssets={handleMediaSelect}
        />
      )}
    </div>
  );
};

export default WordPressEditor;
