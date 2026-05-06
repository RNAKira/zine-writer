export interface Article {
  id: string;
  title: string;
  subtitle: string;
  author: string;
  coverImage: string;
  content: ArticleBlock[];
  endMark: string;
  endText: string;
  createdAt: number;
  updatedAt: number;
  theme: ThemeConfig;
}

export interface ArticleBlock {
  id: string;
  type: 'paragraph' | 'heading' | 'quote' | 'image';
  content: string;
  styles: TextStyle;
}

export interface TextStyle {
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  fontSize?: number;
  color?: string;
  alignment?: 'left' | 'center' | 'right' | 'justify';
}

export interface ThemeConfig {
  primaryColor: string;
  backgroundColor: string;
  textColor: string;
  accentColor: string;
  fontFamily: string;
  enableDropCap: boolean;
  baseFontSize: number;
  subtitleAbove: boolean;
}

export const DEFAULT_THEME: ThemeConfig = {
  primaryColor: '#2f2f2f',
  backgroundColor: '#ffffff',
  textColor: '#333333',
  accentColor: '#00c7c4',
  fontFamily: "'Mukta', 'PingFang SC', 'Microsoft YaHei', sans-serif",
  enableDropCap: false,
  baseFontSize: 16,
  subtitleAbove: true
};

export const THEMES: Record<string, ThemeConfig> = {
  zine: DEFAULT_THEME,
  classic: {
    primaryColor: '#1a1a1a',
    backgroundColor: '#faf9f7',
    textColor: '#333333',
    accentColor: '#c9a86c',
    fontFamily: "'Noto Serif SC', Georgia, serif",
    enableDropCap: true,
    baseFontSize: 16,
    subtitleAbove: true
  },
  modern: {
    primaryColor: '#0a0a0a',
    backgroundColor: '#ffffff',
    textColor: '#1a1a1a',
    accentColor: '#2563eb',
    fontFamily: "'Noto Sans SC', -apple-system, sans-serif",
    enableDropCap: false,
    baseFontSize: 15,
    subtitleAbove: false
  },
  warm: {
    primaryColor: '#3d2914',
    backgroundColor: '#fefcf8',
    textColor: '#4a3728',
    accentColor: '#d4a574',
    fontFamily: "'Noto Serif SC', Georgia, serif",
    enableDropCap: true,
    baseFontSize: 16,
    subtitleAbove: true
  },
  dark: {
    primaryColor: '#e0e0e0',
    backgroundColor: '#1a1a1a',
    textColor: '#d0d0d0',
    accentColor: '#64b5f6',
    fontFamily: "'Noto Sans SC', -apple-system, sans-serif",
    enableDropCap: false,
    baseFontSize: 15,
    subtitleAbove: false
  },
  elegant: {
    primaryColor: '#2c1810',
    backgroundColor: '#f8f6f3',
    textColor: '#3d2817',
    accentColor: '#8b6914',
    fontFamily: "'Noto Serif SC', Georgia, serif",
    enableDropCap: true,
    baseFontSize: 16,
    subtitleAbove: true
  }
};

export const PRESET_FONTS = [
  { name: 'Zine 默认', value: "'Mukta', 'PingFang SC', 'Microsoft YaHei', sans-serif" },
  { name: 'Zine 标题', value: "'PT Serif', 'Source Han Serif SC', 'Songti SC', serif" },
  { name: '思源宋体', value: "'Noto Serif SC', Georgia, serif" },
  { name: '思源黑体', value: "'Noto Sans SC', -apple-system, sans-serif" },
  { name: '霞鹜文楷', value: "'LXGW WenKai', 'LXGWWenKai', serif" },
  { name: '苹方', value: "'PingFang SC', -apple-system, sans-serif" },
  { name: '微软雅黑', value: "'Microsoft YaHei', sans-serif" },
  { name: '宋体', value: "'SimSun', 'STSong', serif" },
  { name: '黑体', value: "'SimHei', 'STHeiti', sans-serif" },
  { name: '楷体', value: "'KaiTi', 'STKaiti', serif" },
  { name: 'Georgia', value: "Georgia, 'Times New Roman', serif" },
  { name: 'Inter', value: "Inter, -apple-system, sans-serif" },
];

export async function detectLocalFonts(): Promise<string[]> {
  try {
    // @ts-ignore - Local Font Access API
    if (typeof window.queryLocalFonts === 'function') {
      // @ts-ignore
      const fonts: Array<{ family: string }> = await window.queryLocalFonts();
      const fontNames = [...new Set(fonts.map((f) => f.family))];
      return fontNames.sort();
    }
  } catch (e) {
    console.log('Local font access not supported');
  }
  return [];
}

export function createNewArticle(): Article {
  const now = Date.now();
  return {
    id: now.toString(),
    title: '',
    subtitle: '',
    author: '',
    coverImage: '',
    content: [createNewBlock('paragraph')],
    endMark: '✦',
    endText: 'END',
    createdAt: now,
    updatedAt: now,
    theme: { ...DEFAULT_THEME }
  };
}

export function createNewBlock(type: ArticleBlock['type'] = 'paragraph'): ArticleBlock {
  return {
    id: `block-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    type,
    content: '',
    styles: {}
  };
}
