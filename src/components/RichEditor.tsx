import { useState } from 'react';
import {
  Bold, Italic, Underline, Strikethrough, AlignLeft, AlignCenter, AlignRight,
  Type, Image as ImageIcon, Heading, Quote
} from 'lucide-react';
import type { Article, ArticleBlock } from '../types';

interface RichEditorProps {
  article: Article | null;
  onUpdate: (updates: Partial<Article>) => void;
  onAddBlock: (type: ArticleBlock['type'], afterId?: string) => void;
  onRemoveBlock: (blockId: string) => void;
}

const FONT_SIZES = [
  { label: '小', value: 85 },
  { label: '中', value: 100 },
  { label: '大', value: 120 },
  { label: '特大', value: 150 },
];

export function RichEditor({ article, onUpdate, onAddBlock, onRemoveBlock }: RichEditorProps) {
  const [activeBlockId, setActiveBlockId] = useState<string | null>(null);

  if (!article) {
    return (
      <div className="editor empty">
        <div className="welcome">
          <h1>✦ Zine Writer</h1>
          <p>选择或创建一篇文章开始写作</p>
        </div>
      </div>
    );
  }

  const content = article.content;

  const updateBlock = (blockId: string, updates: Partial<ArticleBlock>) => {
    const newContent = content.map(block =>
      block.id === blockId ? { ...block, ...updates } : block
    );
    onUpdate({ content: newContent });
  };

  const updateBlockStyle = (blockId: string, styleUpdates: ArticleBlock['styles']) => {
    const block = content.find(b => b.id === blockId);
    if (!block) return;
    updateBlock(blockId, {
      styles: { ...block.styles, ...styleUpdates }
    });
  };

  const handleImageUpload = (blockId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updateBlock(blockId, { content: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const ToolbarButton = ({
    active,
    onClick,
    children,
    title
  }: { active?: boolean; onClick: () => void; children: React.ReactNode; title?: string }) => (
    <button
      className={`toolbar-btn ${active ? 'active' : ''}`}
      onClick={onClick}
      title={title}
    >
      {children}
    </button>
  );

  const activeBlock = content.find(b => b.id === activeBlockId);

  return (
    <div className="editor rich-editor">
      {/* 元信息编辑 */}
      <div className="meta-section">
        <div className="field-group">
          <label>文章标题</label>
          <input
            type="text"
            value={article.title}
            onChange={(e) => onUpdate({ title: e.target.value })}
            placeholder="输入标题..."
            className="title-input"
          />
        </div>

        <div className="field-group">
          <label>副标题</label>
          <input
            type="text"
            value={article.subtitle}
            onChange={(e) => onUpdate({ subtitle: e.target.value })}
            placeholder="输入副标题（可选）..."
            className="subtitle-input"
          />
        </div>

        <div className="field-group">
          <label>作者</label>
          <input
            type="text"
            value={article.author}
            onChange={(e) => onUpdate({ author: e.target.value })}
            placeholder="输入作者名..."
            className="author-input"
          />
        </div>

        <div className="field-group">
          <label>头图</label>
          <div className="cover-upload">
            {article.coverImage ? (
              <div className="cover-preview">
                <img src={article.coverImage} alt="Cover" />
                <button className="remove-cover" onClick={() => onUpdate({ coverImage: '' })}>
                  ×
                </button>
              </div>
            ) : (
              <label className="upload-placeholder">
                <ImageIcon size={32} />
                <span>点击上传头图</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => onUpdate({ coverImage: reader.result as string });
                      reader.readAsDataURL(file);
                    }
                  }}
                  hidden
                />
              </label>
            )}
          </div>
        </div>
      </div>

      {/* 格式工具栏 */}
      {activeBlock && (
        <div className="format-toolbar">
          <div className="toolbar-group">
            <ToolbarButton
              active={activeBlock.styles?.bold}
              onClick={() => updateBlockStyle(activeBlock.id, { bold: !activeBlock.styles?.bold })}
              title="加粗"
            >
              <Bold size={16} />
            </ToolbarButton>
            <ToolbarButton
              active={activeBlock.styles?.italic}
              onClick={() => updateBlockStyle(activeBlock.id, { italic: !activeBlock.styles?.italic })}
              title="斜体"
            >
              <Italic size={16} />
            </ToolbarButton>
            <ToolbarButton
              active={activeBlock.styles?.underline}
              onClick={() => updateBlockStyle(activeBlock.id, { underline: !activeBlock.styles?.underline })}
              title="下划线"
            >
              <Underline size={16} />
            </ToolbarButton>
            <ToolbarButton
              active={activeBlock.styles?.strikethrough}
              onClick={() => updateBlockStyle(activeBlock.id, { strikethrough: !activeBlock.styles?.strikethrough })}
              title="删除线"
            >
              <Strikethrough size={16} />
            </ToolbarButton>
          </div>

          <div className="toolbar-divider" />

          <div className="toolbar-group">
            <ToolbarButton
              active={activeBlock.styles?.alignment === 'left'}
              onClick={() => updateBlockStyle(activeBlock.id, { alignment: 'left' })}
              title="左对齐"
            >
              <AlignLeft size={16} />
            </ToolbarButton>
            <ToolbarButton
              active={activeBlock.styles?.alignment === 'center'}
              onClick={() => updateBlockStyle(activeBlock.id, { alignment: 'center' })}
              title="居中"
            >
              <AlignCenter size={16} />
            </ToolbarButton>
            <ToolbarButton
              active={activeBlock.styles?.alignment === 'right'}
              onClick={() => updateBlockStyle(activeBlock.id, { alignment: 'right' })}
              title="右对齐"
            >
              <AlignRight size={16} />
            </ToolbarButton>
          </div>

          <div className="toolbar-divider" />

          <div className="toolbar-group font-size-group">
            <Type size={14} />
            <select
              value={activeBlock.styles?.fontSize || 100}
              onChange={(e) => updateBlockStyle(activeBlock.id, { fontSize: Number(e.target.value) })}
            >
              {FONT_SIZES.map(size => (
                <option key={size.value} value={size.value}>{size.label}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* 内容块编辑器 */}
      <div className="content-blocks">
        {content.map((block) => (
          <div
            key={block.id}
            className={`content-block ${activeBlockId === block.id ? 'active' : ''}`}
            onClick={() => setActiveBlockId(block.id)}
          >
            <div className="block-controls">
              <button
                className="block-type-btn"
                onClick={() => {
                  const types: ArticleBlock['type'][] = ['paragraph', 'heading', 'quote'];
                  const currentIndex = types.indexOf(block.type);
                  const nextType = types[(currentIndex + 1) % types.length];
                  updateBlock(block.id, { type: nextType });
                }}
                title="切换类型"
              >
                {block.type === 'paragraph' && <Type size={14} />}
                {block.type === 'heading' && <Heading size={14} />}
                {block.type === 'quote' && <Quote size={14} />}
                {block.type === 'image' && <ImageIcon size={14} />}
              </button>
              <button
                onClick={() => onRemoveBlock(block.id)}
                className="remove-block-btn"
                title="删除"
              >
                ×
              </button>
            </div>

            {block.type === 'image' ? (
              <div className="image-block">
                {block.content ? (
                  <img src={block.content} alt="" />
                ) : (
                  <label className="image-placeholder">
                    <ImageIcon size={24} />
                    <span>点击上传图片</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(block.id, e)}
                      hidden
                    />
                  </label>
                )}
              </div>
            ) : (
              <textarea
                value={block.content}
                onChange={(e) => updateBlock(block.id, { content: e.target.value })}
                placeholder={
                  block.type === 'heading' ? '标题...' :
                  block.type === 'quote' ? '引用...' :
                  '在此输入正文...'
                }
                className={`block-textarea ${block.type}`}
                style={{
                  fontWeight: block.styles?.bold ? 'bold' : 'normal',
                  fontStyle: block.styles?.italic ? 'italic' : 'normal',
                  textDecoration: [
                    block.styles?.underline ? 'underline' : '',
                    block.styles?.strikethrough ? 'line-through' : ''
                  ].filter(Boolean).join(' ') || 'none',
                  textAlign: block.styles?.alignment || 'left',
                  fontSize: `${block.styles?.fontSize || 100}%`,
                }}
              />
            )}
          </div>
        ))}

        <button
          className="add-block-btn"
          onClick={() => onAddBlock('paragraph')}
        >
          + 添加段落
        </button>
      </div>
    </div>
  );
}
