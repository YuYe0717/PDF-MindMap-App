# Google Gemini API 配置指南

## 功能概述

PDF 思维导图生成器现已支持 Google Gemini API。所有 API 配置信息（包括 API 密钥）都会自动保存到浏览器本地存储中，无需每次都重新输入。

## 获取 API 密钥

1. 访问 [Google AI Studio](https://makersuite.google.com/app/apikey)
2. 登录您的 Google 账号
3. 点击 "Create API Key"（创建 API 密钥）
4. 复制生成的 API 密钥

## 配置步骤

### 1. 打开 AI 配置面板

在应用首页，点击 "🤖 AI配置" 标题展开配置面板。

### 2. 选择 Gemini 作为 API 类型

在 "API类型" 下拉菜单中选择 "Google Gemini"。

### 3. 输入 API 密钥

在 "API密钥" 输入框中粘贴您的 Gemini API 密钥。

### 4. 自动保存

配置信息会自动保存到浏览器本地存储，下次访问时会自动加载。

## 配置参数说明

- **API URL**: `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent`
- **模型**: `gemini-pro`
- **温度**: 0.7（推荐，可调整范围为 0-1）
- **最大令牌**: 3000（可调整范围为 100-8000）

## 使用方法

1. 配置完成后，选择并上传一个 PDF 文件
2. 点击处理，系统将使用 Gemini API 生成思维导图
3. 处理完成后，可以导出为 SVG、PNG 或其他格式

## 注意事项

- API 密钥会自动加密存储（使用浏览器的 localStorage）
- 切换设备时需要重新配置 API 密钥
- 建议定期更换 API 密钥以提高安全性
- 如果 API 调用失败，系统会自动降级到本地规则生成

## 故障排查

### API 调用失败

1. 检查 API 密钥是否正确
2. 确认网络连接正常
3. 检查 API 配额是否已用完
4. 查看浏览器控制台的错误信息

### 配置未保存

1. 检查浏览器是否允许 localStorage
2. 尝试在隐私模式下测试
3. 清除浏览器缓存后重试

## 支持的模型

- **gemini-pro**: 标准 Gemini 模型，适合大多数任务
- **gemini-pro-vision**: 支持多模态输入（如需要图片处理）

## 技术细节

### API 请求格式

Gemini API 使用以下格式：

```json
{
  "contents": [{
    "parts": [{
      "text": "用户提示词"
    }]
  }],
  "generationConfig": {
    "temperature": 0.7,
    "maxOutputTokens": 3000
  }
}
```

### API Key 使用方式

Gemini API 的密钥通过查询参数传递：

```
https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=YOUR_API_KEY
```

### 响应格式

Gemini API 返回以下格式：

```json
{
  "candidates": [{
    "content": {
      "parts": [{
        "text": "模型响应内容"
      }]
    }
  }]
}
```

## 更新日志

- 2024-XX-XX: 添加 Gemini API 支持
- 自动保存 API 密钥功能已启用
- 支持所有常用 AI 模型：OpenAI、DeepSeek、Gemini、通义千问

