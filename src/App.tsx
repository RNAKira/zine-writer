import { useState, useCallback, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Toolbar } from './components/Toolbar';
import { RichEditor } from './components/RichEditor';
import { Preview } from './components/Preview';
import { ZenMode } from './components/ZenMode';
import { useArticles } from './hooks/useArticles';
import { exportToImage, generateFileName } from './utils/exportImage';
import './App.css';

function App() {
  const {
    articles,
    currentArticle,
    searchQuery,
    setSearchQuery,
    createArticle,
    loadArticle,
    saveCurrentArticle,
    deleteArticle,
    updateTheme,
    addBlock,
    removeBlock
  } = useArticles();

  const [isMobilePreview, setIsMobilePreview] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [isZenMode, setIsZenMode] = useState(false);
  const [exportWidth, setExportWidth] = useState<number | 'auto'>('auto');

  // 根据预览模式计算导出宽度
  const getExportWidth = useCallback(() => {
    if (exportWidth === 'auto') {
      return isMobilePreview ? 375 : 680;
    }
    return exportWidth;
  }, [exportWidth, isMobilePreview]);

  // 页面加载时尝试恢复当前文章
  useEffect(() => {
    const savedArticleId = localStorage.getItem('zine-writer-current-article');
    if (savedArticleId) {
      loadArticle(savedArticleId);
    }
  }, [loadArticle]);

  // 保存当前文章ID
  useEffect(() => {
    if (currentArticle) {
      localStorage.setItem('zine-writer-current-article', currentArticle.id);
    }
  }, [currentArticle]);

  const handleExport = useCallback(async () => {
    const exportElement = document.getElementById('article-export');
    if (!exportElement || !currentArticle) return;

    setIsExporting(true);
    try {
      const fileName = generateFileName(currentArticle.title || 'untitled');
      const width = getExportWidth();
      await exportToImage(exportElement, fileName, width);
    } catch (error) {
      console.error('Export failed:', error);
      alert('导出失败，请重试');
    } finally {
      setIsExporting(false);
    }
  }, [currentArticle, getExportWidth]);

  return (
    <div className="app">
      <Sidebar
        articles={articles}
        currentId={currentArticle?.id || null}
        onSelect={loadArticle}
        onCreate={createArticle}
        onDelete={deleteArticle}
        searchQuery={searchQuery}
        onSearch={setSearchQuery}
      />

      <main className="main">
        <Toolbar
          article={currentArticle}
          isMobilePreview={isMobilePreview}
          exportWidth={exportWidth}
          onThemeChange={updateTheme}
          onTogglePreview={() => setIsMobilePreview(!isMobilePreview)}
          onExport={handleExport}
          onZenMode={() => setIsZenMode(true)}
          onExportWidthChange={setExportWidth}
        />

        <div className="workspace">
          <RichEditor
            article={currentArticle}
            onUpdate={saveCurrentArticle}
            onAddBlock={addBlock}
            onRemoveBlock={removeBlock}
          />
          <Preview
            article={currentArticle}
            isMobile={isMobilePreview}
          />
        </div>
      </main>

      {currentArticle && (
        <ZenMode
          article={currentArticle}
          isOpen={isZenMode}
          onClose={() => setIsZenMode(false)}
          onUpdate={saveCurrentArticle}
          onThemeChange={updateTheme}
        />
      )}

      {isExporting && (
        <div className="export-overlay">
          <div className="export-spinner">
            <div className="spinner" />
            <p>正在生成图片...</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
