# PDF思维导图生成器 - 模块化架构

## 🎯 架构说明

本项目已完全重构为模块化架构，严格按照以下流程实现：

```
解析PDF文本 → 预处理与文本块分割 → 构建提示词并调用API → 解析模型返回的层级文本 → 使用前端库渲染成可视化思维导图
```

每个模块都包含：
- ✅ 独立的功能实现
- ✅ 可视化测试环节
- ✅ 试运行验证机制
- ✅ 详细的日志输出

## 📦 模块说明

### 模块1: PDF文本解析 (`src/modules/1-PDFParser.ts`)

**功能**：
- 解析PDF文件并提取文本内容
- 支持File、ArrayBuffer、Uint8Array、Base64多种输入格式
- 提供详细的调试信息（文件名、大小、解析时间）

**主要方法**：
```typescript
await PDFParser.parse(file);           // 解析文件
await PDFParser.parseFromBase64(base64); // 从Base64解析
PDFParser.validateResult(result);       // 验证结果
```

**输出**：
```typescript
{
  success: boolean,
  text: string,              // 提取的文本
  numPages: number,          // 页数
  metadata?: any,            // PDF元数据
  debug: {
    fileName: string,
    fileSize: number,
    parseTime: number        // 解析耗时（ms）
  }
}
```

---

### 模块2: 文本预处理与分割 (`src/modules/2-TextPreprocessor.ts`)

**功能**：
- 清理文本（移除多余空白、统一格式）
- 智能分割文本块（标题、段落、列表）
- 计算统计信息

**主要方法**：
```typescript
TextPreprocessor.preprocess(rawText);          // 预处理文本
TextPreprocessor.groupBlocksForAI(blocks);     // 分组供AI处理
TextPreprocessor.validateResult(result);       // 验证结果
```

**输出**：
```typescript
{
  success: boolean,
  cleanedText: string,       // 清理后的文本
  blocks: TextBlock[],       // 文本块数组
  statistics: {
    totalChars: number,
    totalWords: number,
    totalBlocks: number,
    headingCount: number,
    paragraphCount: number
  }
}
```

---

### 模块3: 提示词构建与API调用 (`src/modules/3-PromptBuilder.ts`)

**功能**：
- 构建优化的AI提示词
- 支持多种AI平台（OpenAI、DeepSeek、通义千问、自定义）
- 本地规则降级方案

**主要方法**：
```typescript
PromptBuilder.buildPrompt(text);           // 构建提示词
PromptBuilder.callAPI(text);               // 调用API
PromptBuilder.updateConfig(config);        // 更新配置
PromptBuilder.validateResult(result);      // 验证结果
```

**配置示例**：
```typescript
{
  apiType: 'openai',
  apiUrl: 'https://api.openai.com/v1/chat/completions',
  apiKey: 'sk-xxx',
  model: 'gpt-3.5-turbo',
  maxTokens: 3000,
  temperature: 0.7
}
```

**输出**：
```typescript
{
  success: boolean,
  prompt: string,            // 发送的提示词
  response: string,          // AI响应
  usage?: {
    promptTokens: number,
    completionTokens: number,
    totalTokens: number
  },
  debug: {
    requestTime: number,     // 请求耗时（ms）
    apiType: string,
    model: string
  }
}
```

---

### 模块4: 响应解析 (`src/modules/4-ResponseParser.ts`)

**功能**：
- 解析AI返回的层级文本
- 清理和优化Markdown格式
- 构建树形结构

**主要方法**：
```typescript
ResponseParser.parse(aiResponse);          // 解析响应
ResponseParser.optimizeMarkdown(markdown); // 优化Markdown
ResponseParser.validateMarkdown(markdown); // 验证格式
ResponseParser.validateResult(result);     // 验证结果
```

**输出**：
```typescript
{
  success: boolean,
  cleanedMarkdown: string,   // 清理后的Markdown
  structure: ParsedNode,     // 树形结构
  statistics: {
    totalNodes: number,
    maxDepth: number,
    headingCount: number,
    listItemCount: number
  }
}
```

---

### 模块5: 思维导图渲染 (`src/modules/5-MindMapRenderer.ts`)

**功能**：
- 使用markmap渲染可视化思维导图
- 支持缩放、拖拽、自适应
- 多彩分支颜色方案

**主要方法**：
```typescript
MindMapRenderer.render(svgElement, markdown, options); // 渲染
MindMapRenderer.updateData(markdown);                  // 更新数据
MindMapRenderer.fit();                                 // 适应视图
MindMapRenderer.exportSVG();                          // 导出SVG
MindMapRenderer.destroy();                            // 销毁实例
```

**输出**：
```typescript
{
  success: boolean,
  markmap: Markmap,          // Markmap实例
  data: any,                 // 渲染数据
  statistics: {
    totalNodes: number,
    maxDepth: number
  }
}
```

---

## 🧪 测试模式

### 启动方式

1. **正常模式**（完整流程）：
   ```bash
   npm start
   # 然后访问：http://localhost:3000
   ```

2. **测试模式**（模块测试）：
   ```bash
   npm start
   # 然后访问：http://localhost:3000?mode=test
   ```

### 测试模式功能

测试模式提供可视化的模块测试界面：

- ✅ 逐个模块测试
- ✅ 实时状态显示
- ✅ 错误信息反馈
- ✅ 性能统计（耗时）
- ✅ 完整流程测试

**使用步骤**：
1. 选择一个PDF文件
2. 点击"运行完整测试"
3. 观察每个模块的执行状态
4. 查看思维导图预览

---

## 🔧 开发指南

### 项目结构

```
src/
├── modules/                    # 核心模块
│   ├── 1-PDFParser.ts         # PDF解析
│   ├── 2-TextPreprocessor.ts  # 文本预处理
│   ├── 3-PromptBuilder.ts     # API调用
│   ├── 4-ResponseParser.ts    # 响应解析
│   └── 5-MindMapRenderer.ts   # 思维导图渲染
├── components/                 # React组件
│   ├── ModuleTester.tsx       # 测试组件
│   ├── AIConfigPanel.tsx      # AI配置面板
│   ├── FileUpload.tsx         # 文件上传
│   ├── MindMapView.tsx        # 思维导图视图
│   └── ExportPanel.tsx        # 导出面板
├── styles/                     # 样式文件
├── App-New.tsx                # 主应用（新架构）
└── index.tsx                  # 入口文件
```

### 添加新模块

1. 在`src/modules/`下创建新模块文件
2. 实现主要功能方法
3. 添加`validate`测试方法
4. 在`ModuleTester.tsx`中添加测试
5. 在`App-New.tsx`中集成

### 日志规范

每个模块都使用统一的日志格式：

```typescript
console.log('[模块名] 操作说明');
console.log('[模块名] 完成! 耗时: Xms');
console.error('[模块名] 错误:', error);
```

---

## 🚀 使用示例

### 完整流程代码

```typescript
// 1. 解析PDF
const pdfResult = await PDFParser.parse(file);

// 2. 预处理文本
const preprocessResult = TextPreprocessor.preprocess(pdfResult.text);

// 3. 调用AI
PromptBuilder.updateConfig({ apiType: 'openai', apiKey: 'xxx' });
const apiResult = await PromptBuilder.callAPI(preprocessResult.cleanedText);

// 4. 解析响应
const parseResult = ResponseParser.parse(apiResult.response);
const markdown = ResponseParser.optimizeMarkdown(parseResult.cleanedMarkdown);

// 5. 渲染思维导图
const renderResult = MindMapRenderer.render(svgElement, markdown);
```

---

## 📊 性能优化

- ✅ PDF解析采用流式处理
- ✅ 文本预处理智能分块
- ✅ API调用支持降级方案
- ✅ 响应解析增量处理
- ✅ 思维导图按需渲染

---

## 🐛 调试技巧

### 查看详细日志

所有模块都输出详细的控制台日志：

```
[PDF解析] 开始解析文件: example.pdf, 大小: 1024000 bytes
[PDF解析] 文档信息: 共 10 页
[PDF解析] 已解析第 1/10 页
...
[PDF解析] 解析完成! 耗时: 2345ms, 文本长度: 50000
```

### 验证每一步结果

```typescript
const result = await PDFParser.parse(file);
const validation = PDFParser.validateResult(result);

if (!validation.isValid) {
  console.error('验证失败:', validation.issues);
}
```

---

## 📝 更新日志

### v2.0.0 (当前版本)

- ✅ 完全重构为模块化架构
- ✅ 每个模块独立可测试
- ✅ 添加测试模式界面
- ✅ 详细的日志和调试信息
- ✅ 完善的错误处理
- ✅ 验证机制

---

## 🤝 贡献指南

1. 每个模块必须包含`validate`方法
2. 所有异步操作必须有错误处理
3. 输出详细的日志信息
4. 在测试模式中添加测试用例

---

## 📄 许可证

MIT License










