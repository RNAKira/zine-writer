import { useState, useEffect } from 'react';
import { Download, Type, Palette, Smartphone, Monitor, Maximize2, Settings, Check, RefreshCw } from 'lucide-react';
import { THEMES, PRESET_FONTS, detectLocalFonts, type Article, type ThemeConfig } from '../types';

interface ToolbarProps {
  article: Article | null;
  isMobilePreview: boolean;
  exportWidth: number | 'auto';
  onThemeChange: (theme: ThemeConfig) => void;
  onTogglePreview: () => void;
  onExport: () => void;
  onZenMode: () => void;
  onExportWidthChange: (width: number | 'auto') => void;
}

export function Toolbar({
  article,
  isMobilePreview,
  exportWidth,
  onThemeChange,
  onTogglePreview,
  onExport,
  onZenMode,
  onExportWidthChange
}: ToolbarProps) {
  const [localFonts, setLocalFonts] = useState<string[]>([]);
  const [showFontMenu, setShowFontMenu] = useState(false);

  useEffect(() => {
    detectLocalFonts().then(setLocalFonts);
  }, []);

  if (!article) return null;

  const toggleDropCap = () => {
    onThemeChange({
      ...article.theme,
      enableDropCap: !article.theme.enableDropCap
    });
  };

  const handleFontSelect = (fontValue: string) => {
    onThemeChange({
      ...article.theme,
      fontFamily: fontValue
    });
    setShowFontMenu(false);
  };

  const updateFontSize = (delta: number) => {
    const newSize = Math.max(12, Math.min(24, article.theme.baseFontSize + delta));
    onThemeChange({
      ...article.theme,
      baseFontSize: newSize
    });
  };

  const getCurrentFontName = () => {
    const preset = PRESET_FONTS.find(f => f.value === article.theme.fontFamily);
    if (preset) return preset.name;
    return '自定义';
  };

  return (
    <div className="toolbar">
      <div className="toolbar-section">
        <span className="toolbar-label">
          <Palette size={14} />
          主题
        </span>
        <div className="theme-selector">
          {Object.entries(THEMES).map(([key, theme]) => (
            <button
              key={key}
              className={`theme-dot ${article.theme.primaryColor === theme.primaryColor ? 'active' : ''}`}
              style={{
                backgroundColor: theme.backgroundColor,
                borderColor: theme.accentColor
              }}
              onClick={() => onThemeChange(theme)}
              title={key}
            />
          ))}
        </div>
      </div>

      <div className="toolbar-divider" />

      <div className="toolbar-section">
        <span className="toolbar-label">
          <Type size={14} />
          字体
        </span>
        <div className="font-selector-wrapper">
          <button
            className="font-select-btn"
            onClick={() => setShowFontMenu(!showFontMenu)}
          >
            {getCurrentFontName()}
          </button>

          {showFontMenu && (
            <div className="font-dropdown">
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
                      className="font-option"
                      onClick={() => handleFontSelect(`'${fontName}', sans-serif`)}
                      style={{ fontFamily: `'${fontName}', sans-serif` }}
                    >
                      {fontName}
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
      </div>

      <div className="toolbar-divider" />

      <div className="toolbar-section">
        <span className="toolbar-label">字号</span>
        <div className="font-size-control">
          <button onClick={() => updateFontSize(-1)}>-</button>
          <span>{article.theme.baseFontSize}px</span>
          <button onClick={() => updateFontSize(1)}>+</button>
        </div>
      </div>

      <div className="toolbar-divider" />

      <div className="toolbar-section">
        <span className="toolbar-label">
          <Type size={14} />
          首字下沉
        </span>
        <button
          className={`toggle-btn ${article.theme.enableDropCap ? 'active' : ''}`}
          onClick={toggleDropCap}
        >
          {article.theme.enableDropCap ? '开启' : '关闭'}
        </button>
      </div>

      <div className="toolbar-divider" />

      <div className="toolbar-section">
        <span className="toolbar-label">
          <Monitor size={14} />
          预览
        </span>
        <button
          className={`preview-toggle ${isMobilePreview ? 'mobile' : ''}`}
          onClick={onTogglePreview}
        >
          {isMobilePreview ? <Smartphone size={14} /> : <Monitor size={14} />}
          <span>{isMobilePreview ? '手机' : '桌面'}</span>
        </button>
      </div>

      <div className="toolbar-spacer" />

      {/* 导出设置 */}
      <div className="toolbar-section">
        <span className="toolbar-label">
          <Settings size={14} />
          导出宽度
        </span>
        <button
          className={`toggle-btn ${exportWidth === 'auto' ? 'active' : ''}`}
          onClick={() => onExportWidthChange(exportWidth === 'auto' ? 1206 : 'auto')}
          title={exportWidth === 'auto' ? '跟随预览模式' : '自定义宽度'}
        >
          <RefreshCw size={14} />
          <span>{exportWidth === 'auto' ? '自动' : '自定义'}</span>
        </button>
        {exportWidth !== 'auto' && (
          <>
            <input
              type="number"
              min={320}
              max={1400}
              value={exportWidth}
              onChange={(e) => onExportWidthChange(Number(e.target.value))}
              className="width-input"
              style={{ width: '60px', marginLeft: '8px' }}
            />
            <span className="unit">px</span>
          </>
        )}
        {exportWidth === 'auto' && (
          <span className="unit" style={{ marginLeft: '8px' }}>
            {isMobilePreview ? '手机 (375px)' : '桌面 (680px)'}
          </span>
        )}
      </div>

      <button className="zen-mode-btn" onClick={onZenMode}>
        <Maximize2 size={16} />
        <span>禅模式</span>
      </button>

      <button className="export-btn" onClick={onExport}>
        <Download size={16} />
        <span>导出长图</span>
      </button>
    </div>
  );
}
