# ✦ Zine Writer

一款优雅的本地排版写作工具，灵感来自 [Zine](https://zine.la)。支持美观的排版样式和手机端长图导出。

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/react-18.2-61dafb.svg)
![TypeScript](https://img.shields.io/badge/typescript-5.2-3178c6.svg)

## ✨ 特性

- 📝 **沉浸式写作体验** - 简洁的编辑器界面，专注创作
- 🧘 **禅模式（Zen Mode）** - 全屏沉浸式写作，按 ESC 退出
- 🎨 **精美排版主题** - 5 种精心设计的主题风格
- 📱 **手机端长图导出** - 一键导出适合手机阅读的长图
- 🖼️ **头图支持** - 为文章添加精美的封面图片
- 💾 **本地自动保存** - 数据存储在浏览器本地，隐私安全
- 🔤 **字体切换** - 宋体/黑体自由切换

## 🚀 快速开始

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

应用将在 http://localhost:3000 启动

### 构建生产版本

```bash
npm run build
```

## 🎯 使用指南

1. **创建文章** - 点击左侧「新建文章」按钮
2. **编辑内容** - 填写标题、副标题、作者和正文
3. **上传头图** - 点击头图区域上传封面图片
4. **选择主题** - 使用工具栏切换不同的配色主题
5. **预览效果** - 切换手机/桌面预览模式
6. **导出长图** - 点击「导出长图」按钮保存 PNG 图片

## 🎨 主题样式

| 主题 | 描述 |
|------|------|
| Classic | 经典米白，温暖优雅 |
| Modern | 现代简约，清爽明快 |
| Warm | 暖色调，复古文艺 |
| Dark | 深色模式，护眼舒适 |
| Elegant | 精致典雅，适合正式文章 |

## 📐 排版特性

- **首行缩进** - 中文段落自动首行缩进两字符
- **首字下沉** - 段落首字放大效果
- **优雅分隔线** - 文章结尾装饰符号
- **精美标题样式** - 多层次标题设计
- **作者署名** - 优雅的作者信息显示

## 🛠️ 技术栈

- React 18 + TypeScript
- Vite 构建工具
- html2canvas 图片导出
- CSS Variables 主题系统
- LocalStorage 本地存储

## 📄 许可证

MIT License
