# PDF思维导图生成器

🚀 一个基于Electron + React的桌面应用，使用AI技术将PDF文档自动转换为可视化的思维导图。

## ✨ 主要功能

- 📄 **PDF解析**：智能提取PDF文档的文本内容和结构
- 🤖 **AI内容提炼**：自动分析文档内容，提取关键要点
- 🎨 **可视化展示**：生成美观的交互式思维导图
- 💾 **多格式导出**：支持PNG、SVG、Markdown、JSON等多种格式
- 🖱️ **交互操作**：支持拖拽、缩放、节点展开/折叠
- 🌐 **跨平台**：支持Windows、macOS、Linux

## 🛠️ 技术栈

### 前端框架
- **Electron** - 跨平台桌面应用框架
- **React 18** - UI组件库
- **TypeScript** - 类型安全
- **Vite** - 快速构建工具

### 核心库
- **pdf.js** - PDF文档解析
- **Markmap** - 思维导图可视化
- **D3.js** - 数据可视化
- **html2canvas** - 图片导出

## 📦 安装与使用

### 环境要求
- Node.js >= 16.0
- npm >= 8.0

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

这将启动：
- Vite开发服务器（端口3000）
- Electron主进程

### 构建应用

```bash
# 构建项目
npm run build

# Windows平台打包
npm run build:win

# macOS平台打包
npm run build:mac

# Linux平台打包
npm run build:linux
```

打包后的应用将在 `release` 目录中。

## 📂 项目结构

```
PDF-MindMap-App/
├── src/
│   ├── main/                    # Electron主进程
│   │   ├── main.ts             # 主入口
│   │   ├── preload.ts          # 预加载脚本
│   │   └── menu.ts             # 应用菜单
│   ├── renderer/               # React渲染进程
│   │   ├── components/         # React组件
│   │   │   ├── FileUpload.tsx  # 文件上传组件
│   │   │   ├── MindMapView.tsx # 思维导图展示
│   │   │   └── ExportPanel.tsx # 导出面板
│   │   ├── utils/              # 工具模块
│   │   │   ├── pdfParser.ts    # PDF解析
│   │   │   ├── aiProcessor.ts  # AI处理
│   │   │   ├── mindMapGenerator.ts  # 导图生成
│   │   │   └── exportUtils.ts  # 导出功能
│   │   ├── styles/             # 样式文件
│   │   ├── App.tsx             # 主应用组件
│   │   └── main.tsx            # 渲染进程入口
│   └── shared/                 # 共享代码
├── dist/                       # 构建输出
├── release/                    # 打包输出
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## 🎯 使用指南

### 1. 上传PDF文件

- 拖拽PDF文件到上传区域
- 或点击上传区域选择文件
- 支持最大50MB的PDF文件

### 2. 自动生成思维导图

应用将自动：
1. 解析PDF文档内容
2. 使用AI提取关键要点
3. 生成可视化思维导图

### 3. 交互操作

- **鼠标拖拽**：移动视图
- **鼠标滚轮**：缩放
- **点击节点**：展开/折叠子节点
- **工具栏按钮**：放大、缩小、适应视图

### 4. 导出思维导图

支持多种格式导出：
- **PNG图片**：高质量位图，适合插入文档
- **SVG矢量图**：可无限缩放，适合编辑
- **Markdown**：纯文本格式，便于编辑
- **JSON**：结构化数据，方便二次开发

## 🔧 配置AI处理

### 使用本地规则（默认）

默认使用基于规则的内容提取，无需配置API。

### 使用云端API（可选）

在 `src/renderer/utils/aiProcessor.ts` 中配置：

```typescript
const aiProcessor = new ContentAnalyzer({
  apiType: 'cloud',
  apiUrl: 'https://api.your-ai-service.com/v1/chat/completions',
  apiKey: 'your-api-key',
  model: 'gpt-3.5-turbo'
});
```

支持的AI服务：
- OpenAI GPT
- DeepSeek
- 其他兼容OpenAI API的服务

## 🎨 界面预览

```
┌────────────────────────────────────────────────┐
│  📊 PDF思维导图生成器                          │
├────────────────────────────────────────────────┤
│                                                │
│  上传区域                                      │
│  ┌──────────────────────────────────────┐    │
│  │                                      │    │
│  │     拖拽PDF文件到此处                │    │
│  │     或点击选择文件                   │    │
│  │                                      │    │
│  └──────────────────────────────────────┘    │
│                                                │
│  思维导图展示区          │  导出面板            │
│  ┌─────────────────┐   │  ┌──────────┐      │
│  │                 │   │  │ PNG      │      │
│  │   思维导图       │   │  │ SVG      │      │
│  │   可视化        │   │  │ Markdown │      │
│  │                 │   │  │ JSON     │      │
│  └─────────────────┘   │  └──────────┘      │
│                                                │
└────────────────────────────────────────────────┘
```

## 🚀 功能特性

### PDF解析
- ✅ 文本提取
- ✅ 结构识别
- ✅ 标题层级分析
- ✅ 段落分组

### AI处理
- ✅ 关键点提取
- ✅ 层级结构生成
- ✅ 主题归类
- ✅ 智能分段

### 思维导图
- ✅ 树形布局
- ✅ 颜色区分
- ✅ 节点折叠
- ✅ 平滑动画
- ✅ 响应式设计

### 导出功能
- ✅ 高质量PNG
- ✅ 矢量SVG
- ✅ Markdown文本
- ✅ JSON数据
- ✅ 批量导出
- ✅ 剪贴板复制

## 📝 开发计划

### v1.0.0 (当前版本)
- [x] 基础PDF解析
- [x] 思维导图生成
- [x] 多格式导出
- [x] 基础UI界面

### v1.1.0 (计划中)
- [ ] 支持更多PDF格式
- [ ] 自定义主题样式
- [ ] 思维导图编辑功能
- [ ] 历史记录管理
- [ ] 多语言支持

### v2.0.0 (未来)
- [ ] 云端同步
- [ ] 协作编辑
- [ ] 更强大的AI分析
- [ ] 移动端支持

## 🤝 贡献指南

欢迎提交Issue和Pull Request！

1. Fork本项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启Pull Request

## 📄 许可证

MIT License

## 👨‍💻 作者

Your Name

## 🙏 致谢

- [Electron](https://www.electronjs.org/)
- [React](https://reactjs.org/)
- [PDF.js](https://mozilla.github.io/pdf.js/)
- [Markmap](https://markmap.js.org/)
- [D3.js](https://d3js.org/)

## 📧 联系方式

如有问题或建议，请通过以下方式联系：

- 提交Issue
- 发送邮件至：your.email@example.com

---

⭐ 如果这个项目对你有帮助，请给个Star！







