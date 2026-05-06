import type { Article } from '../types';

const STORAGE_KEY = 'zine-writer-articles';

export const storage = {
  getArticles(): Article[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  saveArticle(article: Article): void {
    const articles = this.getArticles();
    const index = articles.findIndex(a => a.id === article.id);

    if (index >= 0) {
      articles[index] = article;
    } else {
      articles.unshift(article);
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(articles));
  },

  deleteArticle(id: string): void {
    const articles = this.getArticles().filter(a => a.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(articles));
  },

  getArticle(id: string): Article | undefined {
    return this.getArticles().find(a => a.id === id);
  }
};
