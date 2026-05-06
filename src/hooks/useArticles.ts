import { useState, useEffect, useCallback, useRef } from 'react';
import { storage } from '../utils/storage';
import type { Article, ThemeConfig, ArticleBlock } from '../types';
import { createNewArticle, createNewBlock } from '../types';

// 迁移旧数据格式（带章节的）到新格式（无章节）
function migrateArticle(article: any): Article {
  if (!article) return article;

  // 如果已经是新格式（无 chapters），直接返回
  if (!article.chapters) {
    return article;
  }

  // 从旧格式（带章节）迁移到新格式
  // 将所有章节的内容合并到一个数组中
  const allContent: ArticleBlock[] = [];

  if (article.chapters && Array.isArray(article.chapters)) {
    article.chapters.forEach((chapter: any) => {
      if (chapter.content && Array.isArray(chapter.content)) {
        // 在每个章节前添加章节标题作为 heading
        if (chapter.title && article.chapters.length > 1) {
          allContent.push({
            id: `heading-${chapter.id}`,
            type: 'heading',
            content: chapter.title,
            styles: {}
          });
        }
        allContent.push(...chapter.content);
      }
    });
  }

  // 如果没有内容，创建一个空段落
  if (allContent.length === 0) {
    allContent.push(createNewBlock('paragraph'));
  }

  const migrated: Article = {
    id: article.id || Date.now().toString(),
    title: article.title || '',
    subtitle: article.subtitle || '',
    author: article.author || '',
    coverImage: article.coverImage || '',
    content: allContent,
    createdAt: article.createdAt || Date.now(),
    updatedAt: article.updatedAt || Date.now(),
    theme: {
      ...article.theme,
      baseFontSize: article.theme?.baseFontSize || 16
    }
  };

  return migrated;
}

export function useArticles() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [currentArticle, setCurrentArticle] = useState<Article | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const autoSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const loaded = storage.getArticles().map(migrateArticle);
    setArticles(loaded);
  }, []);

  // 自动保存当前文章
  useEffect(() => {
    if (currentArticle) {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
      autoSaveTimerRef.current = setTimeout(() => {
        storage.saveArticle(currentArticle);
        setArticles(storage.getArticles().map(migrateArticle));
      }, 1000);
    }
    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, [currentArticle]);

  const createArticle = useCallback(() => {
    const newArticle = createNewArticle();
    setCurrentArticle(newArticle);
    return newArticle;
  }, []);

  const loadArticle = useCallback((id: string) => {
    const article = storage.getArticle(id);
    if (article) {
      const migrated = migrateArticle(article);
      setCurrentArticle(migrated);
      return migrated;
    }
    return undefined;
  }, []);

  const saveCurrentArticle = useCallback((updates: Partial<Article>) => {
    if (!currentArticle) return;

    const updated = {
      ...currentArticle,
      ...updates,
      updatedAt: Date.now()
    };

    setCurrentArticle(updated);
    storage.saveArticle(updated);
    setArticles(storage.getArticles().map(migrateArticle));
  }, [currentArticle]);

  const deleteArticle = useCallback((id: string) => {
    storage.deleteArticle(id);
    setArticles(storage.getArticles().map(migrateArticle));
    if (currentArticle?.id === id) {
      setCurrentArticle(null);
    }
  }, [currentArticle]);

  const updateTheme = useCallback((theme: ThemeConfig) => {
    if (!currentArticle) return;
    saveCurrentArticle({ theme });
  }, [currentArticle, saveCurrentArticle]);

  // 内容块操作
  const updateBlock = useCallback((blockId: string, updates: Partial<ArticleBlock>) => {
    if (!currentArticle) return;
    const newContent = currentArticle.content.map(block =>
      block.id === blockId ? { ...block, ...updates } : block
    );
    saveCurrentArticle({ content: newContent });
  }, [currentArticle, saveCurrentArticle]);

  const addBlock = useCallback((type: ArticleBlock['type'] = 'paragraph', afterId?: string) => {
    if (!currentArticle) return;
    const newBlock = createNewBlock(type);

    let newContent: ArticleBlock[];
    if (afterId) {
      const index = currentArticle.content.findIndex(b => b.id === afterId);
      newContent = [...currentArticle.content];
      newContent.splice(index + 1, 0, newBlock);
    } else {
      newContent = [...currentArticle.content, newBlock];
    }

    saveCurrentArticle({ content: newContent });
    return newBlock;
  }, [currentArticle, saveCurrentArticle]);

  const removeBlock = useCallback((blockId: string) => {
    if (!currentArticle) return;
    const newContent = currentArticle.content.filter(b => b.id !== blockId);
    saveCurrentArticle({ content: newContent });
  }, [currentArticle, saveCurrentArticle]);

  // 搜索功能
  const filteredArticles = searchQuery
    ? articles.filter(a =>
        a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.content.some(b => b.content.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : articles;

  return {
    articles: filteredArticles,
    allArticles: articles,
    currentArticle,
    searchQuery,
    setSearchQuery,
    createArticle,
    loadArticle,
    saveCurrentArticle,
    deleteArticle,
    updateTheme,
    updateBlock,
    addBlock,
    removeBlock,
    setCurrentArticle
  };
}
