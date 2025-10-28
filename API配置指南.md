# 🔐 API安全配置指南

## ⚠️ 安全提醒
- **永远不要**在代码、聊天记录或公开场所暴露API密钥
- **立即更换**已泄露的API密钥
- 使用环境变量或配置文件存储敏感信息

## 🔧 安全配置步骤

### 方法1：在应用中直接配置（推荐）
1. 启动应用后，在AI配置面板中：
   - 选择API类型（如OpenAI）
   - 在"API密钥"字段中输入您的密钥
   - 配置完成后，密钥仅存储在本地内存中

### 方法2：使用环境变量（开发环境）
```bash
# Windows PowerShell
$env:OPENAI_API_KEY="your-api-key-here"

# Windows CMD
set OPENAI_API_KEY=your-api-key-here
```

### 方法3：创建本地配置文件
创建 `.env.local` 文件（不会被提交到版本控制）：
```
OPENAI_API_KEY=your-api-key-here
DEEPSEEK_API_KEY=your-deepseek-key-here
```

## 🚀 推荐的API服务配置

### OpenAI配置
- **API URL**: `https://api.openai.com/v1/chat/completions`
- **推荐模型**: 
  - `gpt-3.5-turbo` (经济型)
  - `gpt-4` (高质量)
- **温度**: 0.7
- **最大令牌**: 3000

### DeepSeek配置
- **API URL**: `https://api.deepseek.com/v1/chat/completions`
- **推荐模型**: `deepseek-chat`
- **温度**: 0.7
- **最大令牌**: 3000

### 通义千问配置（推荐中文文档）
- **API URL**: `https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation`
- **推荐模型**: 
  - `qwen-turbo` (快速响应)
  - `qwen-plus` (平衡性能)
  - `qwen-max` (最强性能)
- **温度**: 0.7
- **最大令牌**: 3000

## 📋 测试API连接

1. 配置API密钥后，上传一个测试PDF
2. 观察控制台日志，确认API调用成功
3. 检查生成的思维导图质量

## 🛡️ 安全最佳实践

1. **定期轮换密钥**：每3-6个月更换一次
2. **限制使用范围**：设置API使用限额
3. **监控使用情况**：定期检查API调用记录
4. **备份配置**：安全存储API配置信息

## ❓ 常见问题

**Q: API密钥在哪里输入？**
A: 启动应用后，在AI配置面板的"API密钥"字段中输入

**Q: 如何知道API是否工作正常？**
A: 上传PDF文件，如果成功生成思维导图说明API配置正确

**Q: 可以同时配置多个API吗？**
A: 可以，但每次只能使用一个。可以在不同任务间切换使用
