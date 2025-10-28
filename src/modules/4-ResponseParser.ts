/**
 * 模块4: 模型响应解析模块
 * 功能: 解析AI返回的层级文本并转换为标准Markdown
 * 包含: 可视化测试和试运行环节
 */

export interface ParsedNode {
  id: string;
  content: string;
  level: number;
  type: 'heading' | 'list';
  children: ParsedNode[];
}

export interface ParseResult {
  success: boolean;
  originalResponse: string;
  cleanedMarkdown: string;
  structure: ParsedNode;
  statistics: {
    totalNodes: number;
    maxDepth: number;
    headingCount: number;
    listItemCount: number;
  };
  error?: string;
}

export class ResponseParser {
  /**
   * 解析AI响应
   */
  parse(aiResponse: string): ParseResult {
    const startTime = Date.now();
    console.log('[响应解析] 开始解析AI响应...');

    try {
      // 步骤1: 清理响应
      const cleanedMarkdown = this.cleanResponse(aiResponse);
      console.log(`[响应解析] 清理完成: ${aiResponse.length} -> ${cleanedMarkdown.length} 字符`);

      // 步骤2: 解析结构
      const structure = this.parseStructure(cleanedMarkdown);
      console.log(`[响应解析] 结构解析完成`);

      // 步骤3: 计算统计
      const statistics = this.calculateStatistics(structure);

      const processingTime = Date.now() - startTime;
      console.log(`[响应解析] 完成! 耗时: ${processingTime}ms, 节点数: ${statistics.totalNodes}`);

      return {
        success: true,
        originalResponse: aiResponse,
        cleanedMarkdown,
        structure,
        statistics
      };
    } catch (error) {
      console.error('[响应解析] 错误:', error);

      // 降级处理 - 生成基本结构
      const fallbackMarkdown = this.generateFallbackMarkdown(aiResponse);

      return {
        success: false,
        originalResponse: aiResponse,
        cleanedMarkdown: fallbackMarkdown,
        structure: this.parseStructure(fallbackMarkdown),
        statistics: {
          totalNodes: 1,
          maxDepth: 1,
          headingCount: 1,
          listItemCount: 0
        },
        error: error instanceof Error ? error.message : '未知错误'
      };
    }
  }

  /**
   * 清理响应文本
   */
  private cleanResponse(response: string): string {
    return response
      // 移除markdown代码块标记
      .replace(/```markdown\s*/g, '')
      .replace(/```\s*/g, '')
      // 移除HTML标签
      .replace(/<[^>]+>/g, '')
      // 统一换行符
      .replace(/\r\n/g, '\n')
      // 移除多余空行
      .replace(/\n{3,}/g, '\n\n')
      // 修复标题格式（确保#后有空格）
      .replace(/^(#{1,6})([^#\s])/gm, '$1 $2')
      // 修复列表格式（确保-后有空格）
      .replace(/^([ \t]*)([-*])([^ \t\n])/gm, '$1$2 $3')
      // 移除行首行尾空白
      .split('\n')
      .map(line => line.trimEnd())
      .join('\n')
      .trim();
  }

  /**
   * 解析Markdown结构为树形
   */
  private parseStructure(markdown: string): ParsedNode {
    const lines = markdown.split('\n');
    const root: ParsedNode = {
      id: 'root',
      content: '根节点',
      level: 0,
      type: 'heading',
      children: []
    };

    const stack: ParsedNode[] = [root];
    let nodeId = 0;

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;

      // 解析标题
      const headingMatch = trimmed.match(/^(#{1,6})\s+(.+)$/);
      if (headingMatch) {
        const level = headingMatch[1].length;
        const content = headingMatch[2].trim();

        const node: ParsedNode = {
          id: `node_${nodeId++}`,
          content,
          level,
          type: 'heading',
          children: []
        };

        // 找到正确的父节点
        while (stack.length > 1 && stack[stack.length - 1].level >= level) {
          stack.pop();
        }

        stack[stack.length - 1].children.push(node);
        stack.push(node);

        console.log(`[响应解析] 解析标题: H${level} - ${content.substring(0, 30)}`);
        continue;
      }

      // 解析列表项
      const listMatch = trimmed.match(/^([ \t]*)([-*•])\s+(.+)$/);
      if (listMatch) {
        const indent = listMatch[1].length;
        const content = listMatch[3].trim();
        const level = stack[stack.length - 1].level + 1;

        const node: ParsedNode = {
          id: `node_${nodeId++}`,
          content,
          level,
          type: 'list',
          children: []
        };

        stack[stack.length - 1].children.push(node);

        console.log(`[响应解析] 解析列表项: ${content.substring(0, 30)}`);
      }
    }

    return root;
  }

  /**
   * 计算统计信息
   */
  private calculateStatistics(structure: ParsedNode): {
    totalNodes: number;
    maxDepth: number;
    headingCount: number;
    listItemCount: number;
  } {
    let totalNodes = 0;
    let maxDepth = 0;
    let headingCount = 0;
    let listItemCount = 0;

    const traverse = (node: ParsedNode, depth: number) => {
      totalNodes++;
      maxDepth = Math.max(maxDepth, depth);

      if (node.type === 'heading') headingCount++;
      if (node.type === 'list') listItemCount++;

      for (const child of node.children) {
        traverse(child, depth + 1);
      }
    };

    traverse(structure, 0);

    return {
      totalNodes,
      maxDepth,
      headingCount,
      listItemCount
    };
  }

  /**
   * 生成降级Markdown
   */
  private generateFallbackMarkdown(response: string): string {
    console.log('[响应解析] 生成降级Markdown...');

    // 如果响应看起来已经是Markdown，直接清理后返回
    if (response.includes('#') || response.includes('-')) {
      return this.cleanResponse(response);
    }

    // 否则，将内容转换为简单的Markdown
    const lines = response.split('\n').filter(line => line.trim());
    let markdown = '# 文档内容\n\n';

    let sectionCount = 0;
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;

      // 长段落作为列表项
      if (trimmed.length > 20) {
        if (sectionCount === 0) {
          markdown += '## 主要内容\n\n';
          sectionCount++;
        }
        markdown += `- ${trimmed.substring(0, 150)}\n`;
      }
    }

    return markdown;
  }

  /**
   * 优化Markdown结构
   */
  optimizeMarkdown(markdown: string): string {
    console.log('[响应解析] 优化Markdown结构...');

    const lines = markdown.split('\n');
    const optimized: string[] = [];
    let lastLineType: 'heading' | 'list' | 'empty' | null = null;

    for (const line of lines) {
      const trimmed = line.trim();
      
      // 跳过空行（但保留适当间距）
      if (!trimmed) {
        if (lastLineType !== 'empty') {
          optimized.push('');
          lastLineType = 'empty';
        }
        continue;
      }

      // 标题行
      if (/^#{1,6}\s/.test(trimmed)) {
        // 标题前加空行（除非是第一行）
        if (optimized.length > 0 && lastLineType !== 'empty') {
          optimized.push('');
        }
        optimized.push(trimmed);
        lastLineType = 'heading';
        continue;
      }

      // 列表行
      if (/^([ \t]*)([-*•])\s/.test(trimmed)) {
        optimized.push(trimmed);
        lastLineType = 'list';
        continue;
      }

      // 其他行作为列表项
      if (trimmed.length > 0) {
        optimized.push(`- ${trimmed}`);
        lastLineType = 'list';
      }
    }

    return optimized.join('\n');
  }

  /**
   * 验证Markdown格式
   */
  validateMarkdown(markdown: string): {
    isValid: boolean;
    issues: string[];
    suggestions: string[];
  } {
    const issues: string[] = [];
    const suggestions: string[] = [];

    // 检查是否有标题
    if (!markdown.includes('#')) {
      issues.push('缺少标题');
    }

    // 检查是否有主标题（H1）
    if (!markdown.match(/^#\s/m)) {
      suggestions.push('建议添加一个主标题（# 标题）');
    }

    // 检查内容长度
    if (markdown.trim().length < 20) {
      issues.push('Markdown内容过短');
    }

    // 检查是否有列表或二级标题
    const hasLists = /^[ \t]*[-*•]\s/m.test(markdown);
    const hasSubheadings = /^#{2,6}\s/m.test(markdown);
    
    if (!hasLists && !hasSubheadings) {
      suggestions.push('建议添加列表项或子标题以丰富结构');
    }

    // 检查标题层级是否合理
    const headings = markdown.match(/^#{1,6}\s/gm);
    if (headings && headings.length > 20) {
      suggestions.push(`标题数量较多（${headings.length}个），可能需要简化`);
    }

    return {
      isValid: issues.length === 0,
      issues,
      suggestions
    };
  }

  /**
   * 转换为树形JSON（供调试用）
   */
  toJSON(structure: ParsedNode): any {
    return {
      id: structure.id,
      content: structure.content,
      level: structure.level,
      type: structure.type,
      children: structure.children.map(child => this.toJSON(child))
    };
  }

  /**
   * 测试方法 - 验证解析结果
   */
  validateResult(result: ParseResult): {
    isValid: boolean;
    issues: string[];
  } {
    const issues: string[] = [];

    if (!result.success) {
      issues.push('解析失败');
    }

    if (!result.cleanedMarkdown || result.cleanedMarkdown.trim().length === 0) {
      issues.push('清理后的Markdown为空');
    }

    if (result.statistics.totalNodes < 2) {
      issues.push('解析的节点数过少');
    }

    if (result.statistics.headingCount === 0) {
      issues.push('没有检测到标题节点');
    }

    const markdownValidation = this.validateMarkdown(result.cleanedMarkdown);
    issues.push(...markdownValidation.issues);

    return {
      isValid: issues.length === 0,
      issues
    };
  }
}

// 导出单例
export default new ResponseParser();










