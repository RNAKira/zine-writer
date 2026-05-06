import { useRef } from 'react';
import type { Article, ArticleBlock } from '../types';

interface PreviewProps {
  article: Article | null;
  isMobile: boolean;
}

export function Preview({ article, isMobile }: PreviewProps) {
  const contentRef = useRef<HTMLDivElement>(null);

  if (!article) {
    return (
      <div className="preview empty">
        <p>预览区域</p>
      </div>
    );
  }

  const theme = article.theme;
  const fontFamily = theme.fontFamily || "'Mukta', 'PingFang SC', sans-serif";
  const isZineStyle = theme.accentColor === '#00c7c4';
  const subtitleAbove = theme.subtitleAbove !== false;

  const renderBlock = (block: ArticleBlock, index: number) => {
    const baseStyle: React.CSSProperties = {
      fontWeight: block.styles?.bold ? 'bold' : 'normal',
      fontStyle: block.styles?.italic ? 'italic' : 'normal',
      textDecoration: [
        block.styles?.underline ? 'underline' : '',
        block.styles?.strikethrough ? 'line-through' : ''
      ].filter(Boolean).join(' ') || 'none',
      textAlign: block.styles?.alignment || 'justify',
      fontSize: `${block.styles?.fontSize || 100}%`,
    };

    switch (block.type) {
      case 'heading':
        return (
          <h2
            key={block.id}
            className="article-heading"
            style={{
              ...baseStyle,
              fontSize: `${(block.styles?.fontSize || 150) / 100 * (theme.baseFontSize || 16) * 1.5}px`,
              marginBottom: '1em',
              marginTop: '1.5em',
              color: 'var(--primary-color)',
            }}
          >
            {block.content}
          </h2>
        );
      case 'quote':
        return (
          <blockquote
            key={block.id}
            className="article-quote"
            style={{
              ...baseStyle,
              borderLeft: '3px solid var(--accent-color)',
              paddingLeft: '1em',
              margin: '1.5em 0',
              color: '#666',
              fontStyle: 'italic',
            }}
          >
            {block.content}
          </blockquote>
        );
      case 'image':
        return block.content ? (
          <figure key={block.id} className="article-image" style={{ margin: '1.5em 0' }}>
            <img src={block.content} alt="" style={{ maxWidth: '100%', borderRadius: '4px' }} />
          </figure>
        ) : null;
      default:
        if (!block.content.trim()) return null;
        return (
          <p
            key={block.id}
            className={`article-paragraph ${index === 0 && theme.enableDropCap ? 'drop-cap' : ''}`}
            style={{
              ...baseStyle,
              fontSize: `${(block.styles?.fontSize || 100) / 100 * (theme.baseFontSize || 16)}px`,
              lineHeight: '1.9',
              marginBottom: '1.6em',
              textIndent: block.styles?.alignment === 'justify' ? '2em' : '0',
            }}
          >
            {block.content}
          </p>
        );
    }
  };

  const subtitleEl = article.subtitle ? (
    <p className={`article-subtitle ${subtitleAbove ? 'above' : 'below'}`}>
      {article.subtitle}
    </p>
  ) : null;

  const endMark = article.endMark || '✦';
  const endText = article.endText || 'END';

  return (
    <div className={`preview ${isMobile ? 'mobile-view' : ''}`}>
      <div
        ref={contentRef}
        id="article-export"
        className={`article-render ${isZineStyle ? 'zine-style' : ''}`}
        style={{
          '--primary-color': theme.primaryColor,
          '--background-color': theme.backgroundColor,
          '--text-color': theme.textColor,
          '--accent-color': theme.accentColor,
          '--font-family': fontFamily,
          fontFamily,
          fontSize: `${theme.baseFontSize || 16}px`,
        } as React.CSSProperties}
      >
        <article className="zine-article">
          {article.coverImage && (
            <div className="article-cover">
              <img src={article.coverImage} alt="" />
              <div className="cover-overlay" />
            </div>
          )}

          <header className="article-header">
            {subtitleAbove && subtitleEl}
            <h1 className="article-title">{article.title || '无标题'}</h1>
            {!subtitleAbove && subtitleEl}
            {article.author && (
              <div className="article-author">
                <span className="author-line" />
                <span className="author-name">{article.author}</span>
                <span className="author-line" />
              </div>
            )}
          </header>

          <div className="article-body">
            {article.content.map((block, index) => renderBlock(block, index))}
            {article.content.length === 0 && (
              <p className="placeholder-text">开始写作，内容将显示在这里...</p>
            )}
          </div>

          <footer className="article-footer">
            <div className="end-mark">{endMark}</div>
            <p className="end-text">{endText}</p>
          </footer>
        </article>
      </div>
    </div>
  );
}
