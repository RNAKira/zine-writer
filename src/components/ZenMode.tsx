import { useEffect, useState, useRef, useCallback } from 'react';
import {
  ImageIcon, X, Type as TypeIcon, Bold, Italic, Underline, Strikethrough,
  Heading, Quote, Check, ChevronDown, ArrowUp, ArrowDown
} from 'lucide-react';
import type { Article, ThemeConfig, ArticleBlock } from '../types';
import { PRESET_FONTS, detectLocalFonts } from '../types';

// ── 块 ⇄ HTML 互转 ───────────────────────────────────

function escapeHTML(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function wrapInline(content: string, styles: ArticleBlock['styles']): string {
  let s = content;
  if (styles?.strikethrough) s = `<s>${s}</s>`;
  if (styles?.underline) s = `<u>${s}</u>`;
  if (styles?.italic) s = `<i>${s}</i>`;
  if (styles?.bold) s = `<b>${s}</b>`;
  return s;
}

function blocksToHTML(blocks: ArticleBlock[]): string {
  return blocks
    .map((b) => {
      const inner = wrapInline(escapeHTML(b.content), b.styles);
      switch (b.type) {
        case 'heading':
          return `<h2>${inner}</h2>`;
        case 'quote':
          return `<blockquote>${inner}</blockquote>`;
        default:
          return `<p>${inner}</p>`;
      }
    })
    .join('');
}

function htmlToBlocks(html: string, existing: ArticleBlock[]): ArticleBlock[] {
  const div = document.createElement('div');
  div.innerHTML = html;
  const blocks: ArticleBlock[] = [];
  let i = 0;

  for (const el of Array.from(div.children)) {
    const tag = el.tagName.toUpperCase();

    let type: ArticleBlock['type'] = 'paragraph';
    if (tag === 'H2' || tag === 'H1' || tag === 'H3') type = 'heading';
    else if (tag === 'BLOCKQUOTE') type = 'quote';

    const content = (el as HTMLElement).textContent || '';
    const styles: ArticleBlock['styles'] = {};

    if (el.querySelector('b, strong')) styles.bold = true;
    if (el.querySelector('i, em')) styles.italic = true;
    if (el.querySelector('u')) styles.underline = true;
    if (el.querySelector('s, strike, del')) styles.strikethrough = true;

    // 跳过空块
    if (!content.trim() && type === 'paragraph') continue;

    const old = existing[i];
    blocks.push({
      id: old?.id ?? `block-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`,
      type,
      content,
      styles: {
        alignment: old?.styles?.alignment ?? 'justify',
        ...styles,
      },
    });
    i++;
  }

  if (blocks.length === 0) {
    blocks.push({
      id: `block-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`,
      type: 'paragraph',
      content: '',
      styles: {},
    });
  }

  return blocks;
}

// ── 组件 ──────────────────────────────────────────────

interface ZenModeProps {
  article: Article;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: (updates: Partial<Article>) => void;
  onThemeChange: (theme: ThemeConfig) => void;
}

export function ZenMode({
  article,
  isOpen,
  onClose,
  onUpdate,
  onThemeChange,
}: ZenModeProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const commitAndCloseRef = useRef<() => void>(() => {});
  const [showFormatToolbar, setShowFormatToolbar] = useState(true);
  const [showFontMenu, setShowFontMenu] = useState(false);
  const [localFonts, setLocalFonts] = useState<string[]>([]);

  const commitAndClose = useCallback(() => {
    try {
      if (editorRef.current) {
        const newBlocks = htmlToBlocks(editorRef.current.innerHTML, article.content);
        onUpdate({ content: newBlocks });
      }
    } catch (err) {
      console.error('ZenMode commitAndClose error:', err);
    } finally {
      onClose();
    }
  }, [article.content, onUpdate, onClose]);

  commitAndCloseRef.current = commitAndClose;

  // ESC 退出
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        commitAndCloseRef.current();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  // 点击外部关闭字体下拉
  useEffect(() => {
    if (!showFontMenu) return;
    const handler = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('.font-selector-wrapper')) {
        setShowFontMenu(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [showFontMenu]);

  // 打开时写入 HTML
  useEffect(() => {
    if (isOpen && editorRef.current) {
      editorRef.current.innerHTML = blocksToHTML(article.content);
      editorRef.current.focus();
    }
  }, [isOpen]);

  // ── 格式操作 ──

  const exec = useCallback((command: string, value?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, value);
  }, []);

  // Enter 键确保产生 <p> 而非 <div>
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      // 确保在 <p> 内换段时产生新 <p>
      // 大多数浏览器默认行为已正确，此处做兜底
      setTimeout(() => {
        if (editorRef.current) {
          // 规范化：将空 <div> 转为 <p>
          const divs = editorRef.current.querySelectorAll('div');
          divs.forEach((d) => {
            if (d.parentNode) {
              const p = document.createElement('p');
              p.innerHTML = d.innerHTML || '<br>';
              d.parentNode.replaceChild(p, d);
            }
          });
        }
      }, 0);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdate({ coverImage: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  // 加载本地字体
  useEffect(() => {
    detectLocalFonts().then(setLocalFonts);
  }, []);

  const getCurrentFontName = () => {
    const preset = PRESET_FONTS.find(f => f.value === article.theme.fontFamily);
    if (preset) return preset.name;
    if (localFonts.some(f => article.theme.fontFamily.includes(f))) {
      return article.theme.fontFamily.replace(/'/g, '');
    }
    return 'Zine 默认';
  };

  const handleFontSelect = (fontValue: string) => {
    onThemeChange({ ...article.theme, fontFamily: fontValue });
    setShowFontMenu(false);
  };

  const updateBaseFontSize = (delta: number) => {
    const next = Math.max(12, Math.min(28, article.theme.baseFontSize + delta));
    onThemeChange({ ...article.theme, baseFontSize: next });
  };

  if (!isOpen) return null;

  const theme = article.theme;
  const fontFamily = theme.fontFamily || "'Mukta', 'PingFang SC', sans-serif";

  const ToolbarButton = ({
    active,
    onClick,
    children,
    title,
  }: {
    active?: boolean;
    onClick: () => void;
    children: React.ReactNode;
    title?: string;
  }) => (
    <button
      className={`zen-toolbar-btn ${active ? 'active' : ''}`}
      onMouseDown={(e) => { e.preventDefault(); onClick(); }}
      title={title}
    >
      {children}
    </button>
  );

  return (
    <div
      className="zen-mode"
      style={
        {
          '--primary-color': theme.primaryColor,
          '--background-color': theme.backgroundColor,
          '--text-color': theme.textColor,
          '--accent-color': theme.accentColor,
        } as React.CSSProperties
      }
    >
      {/* 顶部工具栏 */}
      <div className="zen-toolbar">
        <div className="zen-toolbar-left">
          {/* 字体选择 */}
          <div className="font-selector-wrapper">
            <button className="zen-btn" onClick={() => setShowFontMenu(!showFontMenu)}>
              <TypeIcon size={18} />
              <span>{getCurrentFontName()}</span>
              <ChevronDown size={12} />
            </button>

            {showFontMenu && (
              <div className="font-dropdown" style={{ left: 0, width: 260 }}>
                <div className="font-section">
                  <div className="font-section-title">预设字体</div>
                  {PRESET_FONTS.map((font) => (
                    <button
                      key={font.value}
                      className={`font-option ${article.theme.fontFamily === font.value ? 'active' : ''}`}
                      onClick={() => handleFontSelect(font.value)}
                      style={{ fontFamily: font.value }}
                    >
                      {article.theme.fontFamily === font.value && <Check size={14} className="font-check" />}
                      <span>{font.name}</span>
                      <span className="font-sample" style={{ fontFamily: font.value }}>Aa</span>
                    </button>
                  ))}
                </div>

                {localFonts.length > 0 && (
                  <div className="font-section">
                    <div className="font-section-title">本地字体</div>
                    {localFonts.slice(0, 10).map((fontName) => (
                      <button
                        key={fontName}
                        className={`font-option ${article.theme.fontFamily.includes(fontName) ? 'active' : ''}`}
                        onClick={() => handleFontSelect(`'${fontName}', sans-serif`)}
                        style={{ fontFamily: `'${fontName}', sans-serif` }}
                      >
                        {article.theme.fontFamily.includes(fontName) && <Check size={14} className="font-check" />}
                        <span>{fontName}</span>
                      </button>
                    ))}
                  </div>
                )}

                <div className="font-section">
                  <div className="font-section-title">自定义</div>
                  <input
                    type="text"
                    className="font-custom-input"
                    placeholder="输入字体名，如: 'PingFang SC'"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        const value = (e.target as HTMLInputElement).value;
                        if (value) {
                          handleFontSelect(value.includes("'") ? value : `'${value}', sans-serif`);
                        }
                      }
                    }}
                  />
                </div>
              </div>
            )}
          </div>
          <label className="zen-btn" title="上传头图">
            <ImageIcon size={18} />
            <span>头图</span>
            <input type="file" accept="image/*" onChange={handleImageUpload} hidden />
          </label>
          <button
            className={`zen-btn ${showFormatToolbar ? 'active' : ''}`}
            onClick={() => setShowFormatToolbar(!showFormatToolbar)}
            title="格式工具栏"
          >
            <Bold size={18} />
            <span>格式</span>
          </button>
          <div className="zen-toolbar-divider" />
          <span className="zen-btn" style={{ gap: 4 }}>
            <button onClick={() => updateBaseFontSize(-1)}
              style={{ background: 'none', border: '1px solid rgba(0,0,0,0.1)', borderRadius: 4,
                width: 24, height: 24, cursor: 'pointer', fontSize: 16, lineHeight: 1,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'var(--text-color)' }}>−</button>
            <span style={{ minWidth: 32, textAlign: 'center', fontSize: 13 }}>
              {theme.baseFontSize}
            </span>
            <button onClick={() => updateBaseFontSize(1)}
              style={{ background: 'none', border: '1px solid rgba(0,0,0,0.1)', borderRadius: 4,
                width: 24, height: 24, cursor: 'pointer', fontSize: 16, lineHeight: 1,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'var(--text-color)' }}>+</button>
          </span>
        </div>

        <div className="zen-toolbar-center">
          <span className="zen-title-preview">{article.title || '无标题'}</span>
        </div>

        <div className="zen-toolbar-right">
          <button className="zen-btn exit-btn" onClick={commitAndClose} title="退出禅模式 (ESC)">
            <X size={18} />
            <span>退出</span>
          </button>
        </div>
      </div>

      {/* 格式工具栏 */}
      {showFormatToolbar && (
        <div className="zen-format-toolbar">
          <div className="zen-toolbar-group">
            <ToolbarButton onClick={() => exec('bold')} title="加粗">
              <Bold size={16} />
            </ToolbarButton>
            <ToolbarButton onClick={() => exec('italic')} title="斜体">
              <Italic size={16} />
            </ToolbarButton>
            <ToolbarButton onClick={() => exec('underline')} title="下划线">
              <Underline size={16} />
            </ToolbarButton>
            <ToolbarButton onClick={() => exec('strikeThrough')} title="删除线">
              <Strikethrough size={16} />
            </ToolbarButton>
          </div>

          <div className="zen-toolbar-divider" />

          <div className="zen-toolbar-group">
            <ToolbarButton onClick={() => exec('formatBlock', 'h2')} title="标题">
              <Heading size={16} />
            </ToolbarButton>
            <ToolbarButton onClick={() => exec('formatBlock', 'blockquote')} title="引用">
              <Quote size={16} />
            </ToolbarButton>
          </div>
        </div>
      )}

      {/* 编辑区域 */}
      <div className="zen-content" style={{ fontFamily }}>
        <div className="zen-editor-container">
          {article.coverImage && (
            <div className="zen-cover">
              <img src={article.coverImage} alt="" />
              <button className="remove-zen-cover" onClick={() => onUpdate({ coverImage: '' })}>
                <X size={16} />
              </button>
            </div>
          )}

          <div className="zen-header">
            <input type="text" value={article.title}
              onChange={(e) => onUpdate({ title: e.target.value })}
              placeholder="标题" className="zen-title-input" />

            {/* 副标题位置切换 */}
            <div className="zen-subtitle-row">
              <button
                className="zen-subtitle-pos-btn"
                onClick={() => onThemeChange({ ...article.theme, subtitleAbove: !article.theme.subtitleAbove })}
                title={article.theme.subtitleAbove !== false ? '副标题在上方' : '副标题在下方'}
              >
                {article.theme.subtitleAbove !== false ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
                <span>副标题</span>
              </button>
              <input type="text" value={article.subtitle}
                onChange={(e) => onUpdate({ subtitle: e.target.value })}
                placeholder={article.theme.subtitleAbove !== false ? '副标题（标题上方）' : '副标题（标题下方）'}
                className="zen-subtitle-input" />
            </div>

            <input type="text" value={article.author}
              onChange={(e) => onUpdate({ author: e.target.value })}
              placeholder="作者名" className="zen-author-input" />

            {/* 页尾编辑 */}
            <div className="zen-subtitle-row" style={{ marginTop: 12, borderTop: '1px solid rgba(0,0,0,0.06)', paddingTop: 12 }}>
              <input
                type="text"
                value={article.endMark || '✦'}
                onChange={(e) => onUpdate({ endMark: e.target.value })}
                placeholder="✦"
                maxLength={4}
                style={{ width: 40, textAlign: 'center', fontSize: 16, border: 'none', background: 'transparent',
                  color: 'var(--accent-color)', outline: 'none' }}
                title="页尾标记"
              />
              <input type="text" value={article.endText || 'END'}
                onChange={(e) => onUpdate({ endText: e.target.value })}
                placeholder="END"
                maxLength={20}
                style={{ fontSize: 12, border: 'none', background: 'transparent', color: 'var(--text-color)',
                  opacity: 0.5, outline: 'none', flex: 1, textAlign: 'center',
                  letterSpacing: 3, textTransform: 'uppercase' }}
                title="页尾文字"
              />
            </div>
          </div>

          {/* contentEditable 写作区 */}
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            onKeyDown={handleKeyDown}
            className="zen-content-editable"
            style={{ fontFamily, fontSize: `${theme.baseFontSize}px`, color: 'var(--text-color)' }}
            data-placeholder="在此连续写作…"
          />

          <p className="zen-hint">
            Enter 换段 · 选中文字用格式按钮 · ESC 退出
          </p>
        </div>
      </div>

      <div className="zen-stats">
        <span>{editorRef.current?.textContent?.replace(/\s/g, '').length ?? 0} 字</span>
        <span className="zen-divider">·</span>
        <span>ESC 退出</span>
      </div>
    </div>
  );
}
