/**
 * 模块2: 文本预处理与分割模块
 * 功能: 清理、分割和结构化PDF提取的文本
 * 包含: 可视化测试和试运行环节
 */

export interface TextBlock {
  id: string;
  content: string;
  type: 'heading' | 'paragraph' | 'list' | 'unknown';
  level?: number;
  wordCount: number;
  charCount: number;
}

export interface PreprocessResult {
  success: boolean;
  originalText: string;
  cleanedText: string;
  blocks: TextBlock[];
  statistics: {
    totalChars: number;
    totalWords: number;
    totalBlocks: number;
    headingCount: number;
    paragraphCount: number;
  };
  error?: string;
}

export class TextPreprocessor {
  /**
   * 主要预处理方法
   */
  preprocess(rawText: string): PreprocessResult {
    const startTime = Date.now();
    console.log('[文本预处理] 开始处理...');

    try {
      // 步骤1: 清理文本
      const cleanedText = this.cleanText(rawText);
      console.log(`[文本预处理] 清理完成: ${rawText.length} -> ${cleanedText.length} 字符`);

      // 步骤2: 分割文本块
      const blocks = this.splitIntoBlocks(cleanedText);
      console.log(`[文本预处理] 分割完成: ${blocks.length} 个文本块`);

      // 步骤3: 计算统计信息
      const statistics = this.calculateStatistics(blocks, cleanedText);

      const processingTime = Date.now() - startTime;
      console.log(`[文本预处理] 完成! 耗时: ${processingTime}ms`);

      return {
        success: true,
        originalText: rawText,
        cleanedText,
        blocks,
        statistics
      };
    } catch (error) {
      console.error('[文本预处理] 错误:', error);
      return {
        success: false,
        originalText: rawText,
        cleanedText: '',
        blocks: [],
        statistics: {
          totalChars: 0,
          totalWords: 0,
          totalBlocks: 0,
          headingCount: 0,
          paragraphCount: 0
        },
        error: error instanceof Error ? error.message : '未知错误'
      };
    }
  }

  /**
   * 清理文本
   */
  private cleanText(text: string): string {
    return text
      // 移除多余空白
      .replace(/[ \t]+/g, ' ')
      // 统一换行符
      .replace(/\r\n/g, '\n')
      // 移除多余的空行（保留最多2个连续换行）
      .replace(/\n{3,}/g, '\n\n')
      // 移除行首行尾空白
      .split('\n')
      .map(line => line.trim())
      .join('\n')
      // 移除特殊字符
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '')
      .trim();
  }

  /**
   * 分割文本块
   */
  private splitIntoBlocks(text: string): TextBlock[] {
    const blocks: TextBlock[] = [];
    const paragraphs = text.split(/\n\n+/);
    let blockId = 0;

    for (const para of paragraphs) {
      const trimmed = para.trim();
      if (!trimmed || trimmed.length < 3) continue;

      const block: TextBlock = {
        id: `block_${blockId++}`,
        content: trimmed,
        type: this.detectBlockType(trimmed),
        wordCount: this.countWords(trimmed),
        charCount: trimmed.length
      };

      // 如果是标题，检测级别
      if (block.type === 'heading') {
        block.level = this.detectHeadingLevel(trimmed);
      }

      blocks.push(block);
    }

    return blocks;
  }

  /**
   * 检测文本块类型
   */
  private detectBlockType(text: string): 'heading' | 'paragraph' | 'list' | 'unknown' {
    // 列表项
    if (/^[•\-*·①②③④⑤⑥⑦⑧⑨⑩]/.test(text) || /^[(（][0-9]+[)）]/.test(text)) {
      return 'list';
    }

    // 标题特征
    if (this.isHeading(text)) {
      return 'heading';
    }

    // 段落（包含完整句子）
    if (text.length > 20 && /[。！？.!?]/.test(text)) {
      return 'paragraph';
    }

    return 'unknown';
  }

  /**
   * 判断是否为标题
   */
  private isHeading(text: string): boolean {
    // 标题通常较短
    if (text.length > 100) return false;

    return (
      /^第[一二三四五六七八九十百千]+[章节部分]/.test(text) ||  // 中文章节
      /^[0-9]+\.[0-9\.]*\s+/.test(text) ||                      // 编号标题
      /^[一二三四五六七八九十]+[、.]/.test(text) ||              // 中文编号
      /^[A-Z][A-Z\s]{2,}$/.test(text) ||                       // 全大写
      /[:：]\s*$/.test(text)                                   // 以冒号结尾
    );
  }

  /**
   * 检测标题级别
   */
  private detectHeadingLevel(text: string): number {
    // 第X章 -> 1级
    if (/^第[一二三四五六七八九十百千]+章/.test(text)) return 1;
    
    // 第X节 -> 2级
    if (/^第[一二三四五六七八九十百千]+节/.test(text)) return 2;
    
    // 数字编号标题
    const numberMatch = text.match(/^([0-9]+)\.([0-9\.]*)/);
    if (numberMatch) {
      const dots = (numberMatch[0].match(/\./g) || []).length;
      return Math.min(dots, 6);
    }

    // 默认为2级
    return 2;
  }

  /**
   * 统计词数
   */
  private countWords(text: string): number {
    // 中文按字符数
    const chineseChars = (text.match(/[\u4e00-\u9fa5]/g) || []).length;
    
    // 英文按单词数
    const englishWords = (text.match(/[a-zA-Z]+/g) || []).length;
    
    return chineseChars + englishWords;
  }

  /**
   * 计算统计信息
   */
  private calculateStatistics(blocks: TextBlock[], cleanedText: string) {
    let headingCount = 0;
    let paragraphCount = 0;

    for (const block of blocks) {
      if (block.type === 'heading') headingCount++;
      if (block.type === 'paragraph') paragraphCount++;
    }

    return {
      totalChars: cleanedText.length,
      totalWords: this.countWords(cleanedText),
      totalBlocks: blocks.length,
      headingCount,
      paragraphCount
    };
  }

  /**
   * 将文本块重组为段落（用于AI处理）
   */
  groupBlocksForAI(blocks: TextBlock[], maxCharsPerGroup: number = 3000): string[] {
    const groups: string[] = [];
    let currentGroup = '';

    for (const block of blocks) {
      const blockText = block.type === 'heading' 
        ? `\n\n## ${block.content}\n\n` 
        : `${block.content}\n\n`;

      if (currentGroup.length + blockText.length > maxCharsPerGroup && currentGroup) {
        groups.push(currentGroup.trim());
        currentGroup = blockText;
      } else {
        currentGroup += blockText;
      }
    }

    if (currentGroup.trim()) {
      groups.push(currentGroup.trim());
    }

    console.log(`[文本预处理] 分组完成: ${blocks.length} 块 -> ${groups.length} 组`);
    return groups;
  }

  /**
   * 测试方法 - 验证预处理结果
   */
  validateResult(result: PreprocessResult): {
    isValid: boolean;
    issues: string[];
    suggestions: string[];
  } {
    const issues: string[] = [];
    const suggestions: string[] = [];

    if (!result.success) {
      issues.push('预处理失败');
    }

    if (result.blocks.length === 0) {
      issues.push('没有提取到文本块');
    }

    if (result.statistics.totalChars < 100) {
      issues.push('文本内容过少（<100字符）');
    }

    if (result.statistics.headingCount === 0) {
      suggestions.push('未检测到标题，建议检查文本格式');
    }

    if (result.statistics.totalBlocks > 100) {
      suggestions.push(`文本块较多（${result.statistics.totalBlocks}个），建议进行分组处理`);
    }

    return {
      isValid: issues.length === 0,
      issues,
      suggestions
    };
  }
}

// 导出单例
export default new TextPreprocessor();










