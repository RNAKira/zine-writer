import { FileText, Plus, Trash2, Clock, Search, X } from 'lucide-react';
import type { Article } from '../types';

interface SidebarProps {
  articles: Article[];
  currentId: string | null;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onDelete: (id: string) => void;
  searchQuery: string;
  onSearch: (query: string) => void;
}

export function Sidebar({
  articles,
  currentId,
  onSelect,
  onCreate,
  onDelete,
  searchQuery,
  onSearch
}: SidebarProps) {
  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="logo">
          <span className="logo-icon">✦</span>
          <span className="logo-text">Zine Writer</span>
        </div>

        {/* 搜索框 */}
        <div className="search-box">
          <Search size={14} className="search-icon" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="搜索文章..."
            className="search-input"
          />
          {searchQuery && (
            <button className="search-clear" onClick={() => onSearch('')}>
              <X size={14} />
            </button>
          )}
        </div>

        <button className="btn-primary" onClick={onCreate}>
          <Plus size={18} />
          <span>新建文章</span>
        </button>
      </div>

      <div className="articles-list">
        {articles.length === 0 ? (
          <div className="empty-state">
            <FileText size={48} className="empty-icon" />
            <p>{searchQuery ? '未找到匹配的文章' : '还没有文章'}</p>
            {!searchQuery && <p className="empty-sub">点击上方按钮创建第一篇</p>}
          </div>
        ) : (
          articles.map((article) => (
            <div
              key={article.id}
              className={`article-item ${currentId === article.id ? 'active' : ''}`}
              onClick={() => onSelect(article.id)}
            >
              <div className="article-info">
                <h4 className="article-title">
                  {article.title || '无标题'}
                </h4>
                <div className="article-meta">
                  <Clock size={12} />
                  <span>{formatDate(article.updatedAt)}</span>
                </div>
              </div>

              <button
                className="delete-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(article.id);
                }}
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))
        )}
      </div>
    </aside>
  );
}
