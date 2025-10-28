/**
 * 应用配置文件
 * 从环境变量读取配置信息
 */

export const config = {
  apiKey: (import.meta as any).env?.VITE_API_KEY || 'sk-a3150f39acfc4ce1bcc1a9262f533ea6',
  apiUrl: (import.meta as any).env?.VITE_API_URL || 'https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation',
  defaultModel: 'qwen-turbo'
};

export const getDefaultAIConfig = () => ({
  apiType: 'qwen' as const,
  apiUrl: config.apiUrl,
  apiKey: config.apiKey,
  model: config.defaultModel,
  temperature: 0.7,
  maxTokens: 3000
});

