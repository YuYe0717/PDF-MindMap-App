# PDF思维导图生成器 - 网页版

## ✨ 简化完成

本项目已简化为纯网页应用，移除了所有Electron桌面相关代码。

## 📦 项目结构

```
PDF-MindMap-App/
├── src/
│   ├── components/          # React组件
│   │   ├── FileUpload.tsx       # PDF文件上传
│   │   ├── MindMapView.tsx      # 思维导图显示
│   │   ├── ExportPanel.tsx      # 导出功能
│   │   └── AIConfigPanel.tsx    # AI配置
│   ├── utils/               # 工具函数
│   │   ├── pdfParser.ts         # PDF解析
│   │   ├── aiProcessor.ts       # AI处理
│   │   ├── mindMapGenerator.ts  # 思维导图生成
│   │   └── exportUtils.ts       # 导出工具
│   ├── styles/              # 样式文件
│   ├── App.tsx              # 主应用组件
│   └── main.tsx             # 入口文件
├── public/                  # 静态资源
├── index.html               # HTML入口
├── vite.config.ts           # Vite配置
└── package.json             # 依赖配置
```

## 🚀 快速开始

### 1. 安装依赖
```bash
npm install
```

### 2. 启动开发服务器
```bash
npm run dev
# 或直接运行
启动.bat
```

### 3. 访问应用
浏览器自动打开 http://localhost:3000

## 📝 npm命令

- `npm run dev` - 启动开发服务器
- `npm run build` - 构建生产版本
- `npm run preview` - 预览构建结果

## 🔧 核心技术栈

- **前端框架**: React 18 + TypeScript
- **构建工具**: Vite 5
- **PDF处理**: pdfjs-dist
- **思维导图**: markmap-lib + d3
- **HTTP请求**: axios
- **样式**: CSS

## 📋 核心功能

✅ PDF文件上传与解析  
✅ AI智能提取关键点  
✅ 思维导图可视化  
✅ 多格式导出（PNG/SVG/MD/JSON）  
✅ AI配置管理  
✅ 实时预览

## 🎯 已删除的功能

❌ Electron桌面应用  
❌ 主进程/渲染进程分离  
❌ 原生文件对话框  
❌ 实时生成组件（未使用）  
❌ API密钥管理器（已集成到AIConfigPanel）

## 🌐 部署

### Vercel部署
```bash
npm run build
# 将dist文件夹部署到Vercel
```

### Netlify部署
```bash
npm run build
# 将dist文件夹部署到Netlify
```

### GitHub Pages
```bash
npm run build
# 将dist文件夹内容推送到gh-pages分支
```

## ⚙️ 配置

### Vite配置 (vite.config.ts)
- 基础路径: `/`
- 输出目录: `dist`
- 开发服务器端口: 3000
- HMR: 已启用

### TypeScript配置
- 严格模式: 已启用
- JSX: react-jsx
- 模块: ESNext

## 🐛 常见问题

### 1. 端口被占用
修改`vite.config.ts`中的`server.port`

### 2. PDF无法解析
确保PDF文件为标准格式，并且文件大小合理

### 3. AI服务无响应
检查API密钥配置和网络连接

## 📞 技术支持

如有问题，请查看控制台日志（F12）。

## 📄 许可证

MIT License

---

**简化日期**: 2025-10-22  
**版本**: v2.0.0 (Web Only)












