/**
 * AI内容提炼模块
 * 使用AI技术从文档内容中提取关键点并生成思维导图结构
 */

export interface MindMapNode {
  content: string;
  children?: MindMapNode[];
}

export interface AIConfig {
  apiType: 'local' | 'cloud' | 'openai' | 'deepseek' | 'qwen' | 'gemini' | 'custom';
  apiUrl?: string;
  apiKey?: string;
  model?: string;
  maxTokens?: number;
  temperature?: number;
}

export class ContentAnalyzer {
  private config: AIConfig;

  constructor(config: AIConfig = { apiType: 'local' }) {
    this.config = config;
  }

  /**
   * 从文本中提取关键要点
   */
  async extractKeyPoints(text: string): Promise<string> {
    // 如果文本过长，先进行分段处理
    if (text.length > 5000) {
      return await this.extractKeyPointsFromLongText(text);
    }

    const prompt = this.buildExtractionPrompt(text);

    try {
      if (this.config.apiType !== 'local' && this.config.apiUrl) {
        return await this.callCloudAPI(prompt);
      } else {
        return await this.extractWithRules(text);
      }
    } catch (error) {
      console.error('AI处理错误:', error);
      // 降级到基于规则的提取
      return await this.extractWithRules(text);
    }
  }

  /**
   * 测试API连接
   */
  async testAPI(): Promise<string> {
    const testPrompt = '你好，请确认你能正常工作。如果正常，请回复“API连接正常”。';
    // 使用一个临时的、独立的配置进行测试，避免影响主配置
    const testConfig: AIConfig = {
      ...this.config,
      temperature: 0.1, // 使用较低的温度以获得更确定的回复
    };

    // 创建一个新的ContentAnalyzer实例或临时修改当前实例的配置
    const originalConfig = this.config;
    this.config = testConfig;

    try {
      const response = await this.callCloudAPI(testPrompt);
      return response;
    } catch (error) {
      console.error('API测试失败:', error);
      if (error instanceof Error) {
        return `API测试失败: ${error.message}`;
      }
      return 'API测试失败，请检查控制台日志。';
    } finally {
      // 恢复原始配置
      this.config = originalConfig;
    }
  }

  /**
   * 构建提取提示词
   */
          private buildExtractionPrompt(text: string): string {
            return `你是一个专业的文档内容分析助手，擅长将复杂的文档内容提炼为结构清晰、层级分明的思维导图大纲。

# 我的最终目标：
请你将后续提供的PDF文本内容，转化生成一份易于理解的思维导图。

# 请你遵循以下流程进行处理：
1.  **第一步：识别核心主题**。首先确定整个文档讨论的中心主题或核心问题。
2.  **第二步：梳理主要分支**。找出支持或阐述核心主题的3到5个关键分论点，作为思维导图的一级分支。
3.  **第三步：扩展细节**。为每个一级分支寻找2到4个核心论据、数据或案例作为二级节点，避免罗列所有细节。

# 输出格式要求：
- 请使用严格的层级格式输出，以"-"作为列表标识。
- 核心主题作为标题。
- 一级分支前不加空格，二级节点前空两格，以此类推。
- 每个节点语言应简洁、准确，尽量使用短语。

# 示例：
- 人工智能的发展与应用
   - 技术演进
     - 深度学习的突破
     - 大语言模型的兴起
   - 行业影响
     - 自动化内容创作
     - 智能客户服务

# 现在，请对以下PDF文本内容进行处理：
${text}`;
          }

  /**
   * 调用云端API
   */
  public async callCloudAPI(prompt: string): Promise<string> {
    if (!this.config.apiUrl || !this.config.apiKey) {
      throw new Error('未配置API密钥或URL');
    }

    // 根据不同API类型构建请求
    const requestConfig = this.buildAPIRequest(prompt);
    
    // Gemini 使用不同的URL格式
    const apiUrl = this.config.apiType === 'gemini' 
      ? `${this.config.apiUrl}?key=${this.config.apiKey}`
      : this.config.apiUrl;
    
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: requestConfig.headers,
      body: JSON.stringify(requestConfig.body)
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API调用失败: ${response.status} ${response.statusText} - ${errorText}`);
    }

    const data = await response.json();
    return this.extractResponseContent(data);
  }

  /**
   * 构建API请求配置
   */
  private buildAPIRequest(prompt: string): { headers: any; body: any } {
    const headers: any = {
      'Content-Type': 'application/json'
    };

    let body: any;

    switch (this.config.apiType) {
      case 'openai':
        headers['Authorization'] = `Bearer ${this.config.apiKey}`;
        body = {
          model: this.config.model || 'gpt-3.5-turbo',
          messages: [{ role: 'user', content: prompt }],
          temperature: this.config.temperature || 0.7,
          max_tokens: this.config.maxTokens || 3000
        };
        break;

      case 'deepseek':
        headers['Authorization'] = `Bearer ${this.config.apiKey}`;
        body = {
          model: this.config.model || 'deepseek-chat',
          messages: [{ role: 'user', content: prompt }],
          temperature: this.config.temperature || 0.7,
          max_tokens: this.config.maxTokens || 3000,
          stream: false
        };
        break;

      case 'qwen':
        headers['Authorization'] = `Bearer ${this.config.apiKey}`;
        body = {
          model: this.config.model || 'qwen-turbo',
          messages: [{ role: 'user', content: prompt }],
          temperature: this.config.temperature || 0.7,
          max_tokens: this.config.maxTokens || 3000,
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
        headers['Authorization'] = `Bearer ${this.config.apiKey}`;
        body = {
          model: this.config.model || 'gpt-3.5-turbo',
          messages: [{ role: 'user', content: prompt }],
          temperature: this.config.temperature || 0.7,
          max_tokens: this.config.maxTokens || 3000
        };
        break;

      case 'cloud':
        headers['Authorization'] = `Bearer ${this.config.apiKey}`;
        body = {
          model: this.config.model || 'gpt-3.5-turbo',
          messages: [{ role: 'user', content: prompt }],
          temperature: this.config.temperature || 0.7,
          max_tokens: this.config.maxTokens || 3000
        };
        break;

      default:
        throw new Error(`不支持的API类型: ${this.config.apiType}`);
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

    // OpenAI格式
    if (data.choices && data.choices[0] && data.choices[0].message) {
      return data.choices[0].message.content || '';
    }
    
    // DeepSeek格式
    if (data.choices && data.choices[0] && data.choices[0].message) {
      return data.choices[0].message.content || '';
    }
    
    // 通义千问格式
    if (data.output && data.output.text) {
      return data.output.text;
    }
    
    // 通义千问流式响应格式
    if (data.output && data.output.choices && data.output.choices[0]) {
      return data.output.choices[0].message.content || '';
    }
    
    // 通用格式
    if (data.content) {
      return data.content;
    }
    
    if (data.text) {
      return data.text;
    }

    throw new Error('无法解析API响应格式');
  }

  /**
   * 基于规则的内容提取（无需API）
   */
  private async extractWithRules(text: string): Promise<string> {
    const lines = text.split('\n').filter(line => line.trim());
    const structure: { [key: string]: string[] } = {};
    let currentTopic = '主要内容';
    let markdown = '# ' + this.extractTitle(text) + '\n\n';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.length < 3) continue;

      // 识别标题
      if (this.isHeading(trimmed)) {
        currentTopic = trimmed.replace(/^[0-9]+\.?\s*/, '').replace(/^第[一二三四五六七八九十]+[章节]\.?\s*/, '');
        if (!structure[currentTopic]) {
          structure[currentTopic] = [];
        }
        markdown += `## ${currentTopic}\n\n`;
      } 
      // 识别要点
      else if (this.isKeyPoint(trimmed)) {
        if (!structure[currentTopic]) {
          structure[currentTopic] = [];
        }
        structure[currentTopic].push(trimmed);
        markdown += `- ${trimmed}\n`;
      }
      // 提取句子中的关键信息
      else if (trimmed.length > 20 && trimmed.length < 200) {
        const keyInfo = this.extractKeyInfo(trimmed);
        if (keyInfo) {
          if (!structure[currentTopic]) {
            structure[currentTopic] = [];
          }
          structure[currentTopic].push(keyInfo);
          markdown += `  - ${keyInfo}\n`;
        }
      }
    }

    return markdown || this.generateBasicStructure(text);
  }

  /**
   * 处理长文本
   */
  private async extractKeyPointsFromLongText(text: string): Promise<string> {
    // 按段落分割
    const segments = this.splitIntoSegments(text, 3000);
    let combinedMarkdown = `# ${this.extractTitle(text)}\n\n`;

    for (let i = 0; i < segments.length; i++) {
      const segmentResult = await this.extractWithRules(segments[i]);
      // 移除重复的标题
      const cleanResult = segmentResult.replace(/^#[^\n]+\n\n/, '');
      combinedMarkdown += cleanResult + '\n\n';
    }

    return combinedMarkdown;
  }

  /**
   * 提取文档标题
   */
  private extractTitle(text: string): string {
    const lines = text.split('\n').filter(line => line.trim());
    
    // 查找第一个看起来像标题的行
    for (const line of lines.slice(0, 10)) {
      const trimmed = line.trim();
      if (trimmed.length > 5 && trimmed.length < 100) {
        // 移除常见的标题前缀
        return trimmed
          .replace(/^第[一二三四五六七八九十]+章\.?\s*/, '')
          .replace(/^[0-9]+\.?\s*/, '')
          .replace(/^[【\[].+[】\]]\s*/, '');
      }
    }

    return '文档思维导图';
  }

  /**
   * 判断是否为标题
   */
  private isHeading(text: string): boolean {
    return (
      /^[0-9]+\./.test(text) ||
      /^第[一二三四五六七八九十]+[章节]/.test(text) ||
      /^[一二三四五六七八九十]+、/.test(text) ||
      (text.length < 50 && /[：:]\s*$/.test(text))
    );
  }

  /**
   * 判断是否为要点
   */
  private isKeyPoint(text: string): boolean {
    return (
      /^[•\-*·]/.test(text) ||
      /^[(（][0-9]+[)）]/.test(text) ||
      /^[①②③④⑤⑥⑦⑧⑨⑩]/.test(text)
    );
  }

  /**
   * 从句子中提取关键信息
   */
  private extractKeyInfo(sentence: string): string | null {
    // 查找包含关键动词的句子
    const keywords = ['包括', '包含', '具有', '提供', '支持', '实现', '完成', '用于', '能够', '可以'];
    
    for (const keyword of keywords) {
      if (sentence.includes(keyword)) {
        // 提取关键词后面的内容
        const parts = sentence.split(keyword);
        if (parts.length > 1) {
          return parts[1].trim().split(/[，。；]|/)[0].trim();
        }
      }
    }

    return null;
  }

  /**
   * 分割文本为多个段落
   */
  private splitIntoSegments(text: string, maxLength: number): string[] {
    const paragraphs = text.split(/\n\n+/);
    const segments: string[] = [];
    let currentSegment = '';

    for (const para of paragraphs) {
      if (currentSegment.length + para.length > maxLength && currentSegment) {
        segments.push(currentSegment);
        currentSegment = para;
      } else {
        currentSegment += (currentSegment ? '\n\n' : '') + para;
      }
    }

    if (currentSegment) {
      segments.push(currentSegment);
    }

    return segments;
  }

  /**
   * 生成基本结构（降级方案）
   */
  private generateBasicStructure(text: string): string {
    const title = this.extractTitle(text);
    const sentences = text.split(/[。！？.!?]/).filter(s => s.trim().length > 10);
    
    let markdown = `# ${title}\n\n`;
    
    // 取前10个句子作为要点
    const keyPoints = sentences.slice(0, 10);
    keyPoints.forEach(point => {
      const cleaned = point.trim().substring(0, 100);
      if (cleaned.length > 10) {
        markdown += `- ${cleaned}\n`;
      }
    });

    return markdown;
  }

  /**
   * 配置API
   */
  setConfig(config: Partial<AIConfig>) {
    this.config = { ...this.config, ...config };
  }
}

export default new ContentAnalyzer();







