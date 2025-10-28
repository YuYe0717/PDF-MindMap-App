/**
 * 模块3: 提示词构建与AI API调用模块
 * 功能: 构建优化的提示词并调用AI API
 * 包含: 可视化测试和试运行环节
 */

export interface AIConfig {
  apiType: 'local' | 'openai' | 'deepseek' | 'qwen' | 'gemini' | 'custom';
  apiUrl?: string;
  apiKey?: string;
  model?: string;
  maxTokens?: number;
  temperature?: number;
}

export interface PromptResult {
  success: boolean;
  prompt: string;
  response: string;
  usage?: {
    promptTokens?: number;
    completionTokens?: number;
    totalTokens?: number;
  };
  debug?: {
    requestTime?: number;
    apiType?: string;
    model?: string;
  };
  error?: string;
}

export class PromptBuilder {
  private config: AIConfig;

  constructor(config: AIConfig = { apiType: 'local' }) {
    this.config = config;
  }

  /**
   * 构建提示词
   */
  buildPrompt(text: string): string {
    console.log('[提示词构建] 开始构建...');
    
    const prompt = `你是一个专业的文档内容分析助手，擅长将复杂的文档内容提炼为结构清晰、层级分明的思维导图大纲。

# 我的最终目标
请你将后续提供的PDF文本内容，转化生成一份易于理解的思维导图。

# 请你遵循以下流程进行处理

## 第一步：识别核心主题
首先确定整个文档讨论的中心主题或核心问题。

## 第二步：梳理主要分支
找出支持或阐述核心主题的3到5个关键分论点，作为思维导图的一级分支。

## 第三步：扩展细节
为每个一级分支寻找2到4个核心论据、数据或案例作为二级节点，避免罗列所有细节。

# 输出格式要求

**重要：请严格按照以下Markdown格式输出**

1. 使用 # 表示核心主题（一级标题）
2. 使用 ## 表示主要分支（二级标题）
3. 使用 ### 表示细节要点（三级标题）
4. 使用 - 表示列表项
5. 每个节点应简洁准确，尽量使用短语

# 示例输出

\`\`\`
# 人工智能的发展与应用

## 技术演进
- 深度学习的突破
- 大语言模型的兴起
- 算力提升的影响

## 行业影响
- 自动化内容创作
- 智能客户服务
- 医疗诊断辅助

## 未来展望
- 通用人工智能
- 伦理与安全挑战
- 人机协作模式
\`\`\`

# 现在，请对以下PDF文本内容进行处理

${text}

# 请开始生成思维导图`;

    console.log(`[提示词构建] 构建完成，长度: ${prompt.length} 字符`);
    return prompt;
  }

  /**
   * 调用AI API
   */
  async callAPI(text: string): Promise<PromptResult> {
    const startTime = Date.now();
    const prompt = this.buildPrompt(text);

    console.log(`[API调用] 开始调用 ${this.config.apiType} API...`);

    try {
      // 本地模式 - 使用规则生成
      if (this.config.apiType === 'local') {
        const response = await this.generateWithRules(text);
        const requestTime = Date.now() - startTime;
        
        console.log(`[API调用] 本地规则生成完成，耗时: ${requestTime}ms`);
        
        return {
          success: true,
          prompt,
          response,
          debug: {
            requestTime,
            apiType: 'local',
            model: 'rule-based'
          }
        };
      }

      // 云端API模式
      if (!this.config.apiUrl || !this.config.apiKey) {
        throw new Error('未配置API URL或API Key');
      }

      const requestConfig = this.buildAPIRequest(prompt);
      
      // Gemini 使用不同的URL格式
      const apiUrl = this.config.apiType === 'gemini' 
        ? `${this.config.apiUrl}?key=${this.config.apiKey}`
        : this.config.apiUrl;
      
      console.log(`[API调用] 发送请求到: ${apiUrl}`);
      
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: requestConfig.headers,
        body: JSON.stringify(requestConfig.body)
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API请求失败: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const data = await response.json();
      const aiResponse = this.extractResponseContent(data);
      const requestTime = Date.now() - startTime;

      console.log(`[API调用] 成功! 耗时: ${requestTime}ms, 响应长度: ${aiResponse.length}`);

      return {
        success: true,
        prompt,
        response: aiResponse,
        usage: this.extractUsageInfo(data),
        debug: {
          requestTime,
          apiType: this.config.apiType,
          model: this.config.model
        }
      };
    } catch (error) {
      const requestTime = Date.now() - startTime;
      console.error('[API调用] 错误:', error);

      // 降级到本地规则
      console.log('[API调用] 降级到本地规则生成...');
      const fallbackResponse = await this.generateWithRules(text);

      return {
        success: false,
        prompt,
        response: fallbackResponse,
        error: error instanceof Error ? error.message : '未知错误',
        debug: {
          requestTime,
          apiType: 'local-fallback',
          model: 'rule-based'
        }
      };
    }
  }

  /**
   * 构建API请求配置
   */
  private buildAPIRequest(prompt: string): { headers: any; body: any } {
    const headers: any = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.config.apiKey}`
    };

    const baseBody = {
      messages: [{ role: 'user', content: prompt }],
      temperature: this.config.temperature || 0.7,
      max_tokens: this.config.maxTokens || 3000
    };

    let body: any;

    switch (this.config.apiType) {
      case 'openai':
        body = {
          ...baseBody,
          model: this.config.model || 'gpt-3.5-turbo'
        };
        break;

      case 'deepseek':
        body = {
          ...baseBody,
          model: this.config.model || 'deepseek-chat',
          stream: false
        };
        break;

      case 'qwen':
        body = {
          ...baseBody,
          model: this.config.model || 'qwen-turbo',
          stream: false
        };
        break;

      case 'gemini':
        // Gemini API 使用不同的格式，不需要 Authorization header
        return {
          headers: {
            'Content-Type': 'application/json'
          },
          body: {
            contents: [{
              parts: [{
                text: prompt
              }]
            }],
            generationConfig: {
              temperature: this.config.temperature || 0.7,
              maxOutputTokens: this.config.maxTokens || 3000
            }
          }
        };

      case 'custom':
        body = {
          ...baseBody,
          model: this.config.model || 'gpt-3.5-turbo'
        };
        break;

      default:
        body = {
          ...baseBody,
          model: this.config.model || 'gpt-3.5-turbo'
        };
    }

    return { headers, body };
  }

  /**
   * 提取API响应内容
   */
  private extractResponseContent(data: any): string {
    // Gemini 格式
    if (data.candidates?.[0]?.content?.parts?.[0]?.text) {
      return data.candidates[0].content.parts[0].text;
    }

    // OpenAI / DeepSeek 格式
    if (data.choices?.[0]?.message?.content) {
      return data.choices[0].message.content;
    }

    // 通义千问格式
    if (data.output?.text) {
      return data.output.text;
    }

    if (data.output?.choices?.[0]?.message?.content) {
      return data.output.choices[0].message.content;
    }

    // 通用格式
    if (data.content) {
      return data.content;
    }

    if (data.text) {
      return data.text;
    }

    throw new Error('无法解析API响应格式: ' + JSON.stringify(data).substring(0, 200));
  }

  /**
   * 提取使用信息
   */
  private extractUsageInfo(data: any): any {
    if (data.usage) {
      return {
        promptTokens: data.usage.prompt_tokens,
        completionTokens: data.usage.completion_tokens,
        totalTokens: data.usage.total_tokens
      };
    }
    return undefined;
  }

  /**
   * 本地规则生成（降级方案）
   */
  private async generateWithRules(text: string): Promise<string> {
    console.log('[规则生成] 使用本地规则生成思维导图...');

    const lines = text.split('\n').filter(line => line.trim());
    
    // 提取标题
    const title = this.extractTitle(lines);
    
    // 提取主要段落
    const sections = this.extractSections(lines);
    
    // 构建Markdown
    let markdown = `# ${title}\n\n`;

    for (const section of sections) {
      markdown += `## ${section.heading}\n\n`;
      for (const point of section.points) {
        markdown += `- ${point}\n`;
      }
      markdown += '\n';
    }

    return markdown;
  }

  /**
   * 提取文档标题
   */
  private extractTitle(lines: string[]): string {
    for (const line of lines.slice(0, 10)) {
      const trimmed = line.trim();
      if (trimmed.length > 5 && trimmed.length < 100) {
        return trimmed
          .replace(/^第[一二三四五六七八九十]+章\.?\s*/, '')
          .replace(/^[0-9]+\.?\s*/, '');
      }
    }
    return '文档思维导图';
  }

  /**
   * 提取章节
   */
  private extractSections(lines: string[]): Array<{ heading: string; points: string[] }> {
    const sections: Array<{ heading: string; points: string[] }> = [];
    let currentSection: { heading: string; points: string[] } | null = null;

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.length < 5) continue;

      // 判断是否为标题
      if (this.isHeading(trimmed)) {
        if (currentSection) {
          sections.push(currentSection);
        }
        currentSection = {
          heading: trimmed.replace(/^[0-9]+\.?\s*/, '').substring(0, 50),
          points: []
        };
      } else if (currentSection && trimmed.length > 10 && trimmed.length < 200) {
        // 提取要点
        const point = trimmed.substring(0, 100);
        if (currentSection.points.length < 5) {
          currentSection.points.push(point);
        }
      }
    }

    if (currentSection) {
      sections.push(currentSection);
    }

    // 确保至少有3个section
    while (sections.length < 3) {
      sections.push({
        heading: `主题 ${sections.length + 1}`,
        points: ['相关内容待补充']
      });
    }

    return sections.slice(0, 6);
  }

  /**
   * 判断是否为标题
   */
  private isHeading(text: string): boolean {
    return (
      /^第[一二三四五六七八九十]+[章节]/.test(text) ||
      /^[0-9]+\.[0-9\.]*\s+/.test(text) ||
      /^[一二三四五六七八九十]+[、.]/.test(text) ||
      (text.length < 50 && /[：:]\s*$/.test(text))
    );
  }

  /**
   * 更新配置
   */
  updateConfig(config: Partial<AIConfig>) {
    this.config = { ...this.config, ...config };
    console.log('[配置更新] AI配置已更新:', this.config.apiType);
  }

  /**
   * 测试方法 - 验证结果
   */
  validateResult(result: PromptResult): {
    isValid: boolean;
    issues: string[];
  } {
    const issues: string[] = [];

    if (!result.success && !result.response) {
      issues.push('API调用失败且无降级响应');
    }

    if (!result.response || result.response.trim().length === 0) {
      issues.push('响应内容为空');
    }

    if (result.response && result.response.length < 50) {
      issues.push('响应内容过短（<50字符）');
    }

    if (result.response && !result.response.includes('#')) {
      issues.push('响应可能不是Markdown格式');
    }

    return {
      isValid: issues.length === 0,
      issues
    };
  }
}

// 导出单例
export default new PromptBuilder();










