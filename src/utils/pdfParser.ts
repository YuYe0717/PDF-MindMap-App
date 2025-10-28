/**
 * PDF解析工具模块
 * 负责从PDF文件中提取文本内容和结构化信息
 */

// 使用动态导入避免Vite的CommonJS模块问题
import { getDocument, GlobalWorkerOptions, version } from 'pdfjs-dist';

// 配置PDF.js worker - 使用更稳定的方式
if (typeof window !== 'undefined') {
  // 浏览器环境
  try {
    // 优先使用本地worker文件
    GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js';
  } catch (error) {
    console.warn('本地worker文件加载失败，使用CDN备选方案:', error);
    // 备选方案：使用CDN版本
    GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${version}/pdf.worker.min.js`;
  }
}

export interface PDFContent {
  text: string;
  numPages: number;
  metadata: any;
  structuredContent?: StructuredContent[];
}

export interface StructuredContent {
  page: number;
  heading?: string;
  content: string;
  level?: number;
}

export class PDFProcessor {
  /**
   * 从base64编码的PDF中提取文本
   */
  async extractTextFromBase64(base64: string): Promise<PDFContent> {
    try {
      // 将base64转换为Uint8Array
      const binary = atob(base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }

      return await this.extractText(bytes);
    } catch (error) {
      console.error('PDF解析错误:', error);
      throw new Error('PDF文件解析失败: ' + (error as Error).message);
    }
  }

  /**
   * 从Uint8Array提取文本
   */
  async extractText(pdfData: Uint8Array): Promise<PDFContent> {
    const loadingTask = getDocument({ data: pdfData });
    const pdf = await loadingTask.promise;

    const numPages = pdf.numPages;
    const metadata = await pdf.getMetadata();
    let fullText = '';
    const structuredContent: StructuredContent[] = [];

    // 提取每一页的内容
    for (let pageNum = 1; pageNum <= numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();
      
      // 组合文本项
      const pageText = textContent.items
        .map((item: any) => item.str)
        .join(' ');

      fullText += pageText + '\n\n';

      // 尝试识别标题和段落结构
      const lines = pageText.split('\n').filter(line => line.trim());
      for (const line of lines) {
        const trimmedLine = line.trim();
        if (trimmedLine.length > 0) {
          // 简单的标题识别逻辑（可以根据需要改进）
          const isHeading = this.isLikelyHeading(trimmedLine);
          structuredContent.push({
            page: pageNum,
            content: trimmedLine,
            heading: isHeading ? trimmedLine : undefined,
            level: isHeading ? this.estimateHeadingLevel(trimmedLine) : undefined
          });
        }
      }
    }

    return {
      text: fullText.trim(),
      numPages,
      metadata: metadata.info,
      structuredContent
    };
  }

  /**
   * 判断文本是否像标题
   */
  private isLikelyHeading(text: string): boolean {
    // 简单的标题判断规则
    return (
      text.length < 100 && // 标题通常较短
      (
        /^[0-9]+\./.test(text) || // 以数字开头
        /^第[一二三四五六七八九十]+章/.test(text) || // 章节标题
        /^[A-Z]/.test(text) || // 以大写字母开头
        text === text.toUpperCase() // 全大写
      )
    );
  }

  /**
   * 估算标题级别
   */
  private estimateHeadingLevel(text: string): number {
    if (/^第[一二三四五六七八九十]+章/.test(text)) return 1;
    if (/^[0-9]+\./.test(text)) {
      const dots = (text.match(/\./g) || []).length;
      return Math.min(dots + 1, 6);
    }
    return 2;
  }

  /**
   * 将结构化内容转换为Markdown格式
   */
  convertToMarkdown(structuredContent: StructuredContent[]): string {
    let markdown = '';
    
    for (const item of structuredContent) {
      if (item.heading && item.level) {
        const headingPrefix = '#'.repeat(item.level);
        markdown += `${headingPrefix} ${item.heading}\n\n`;
      } else {
        markdown += `${item.content}\n\n`;
      }
    }

    return markdown;
  }

  /**
   * 智能分段，按主题分组内容
   */
  segmentByTopic(text: string): string[] {
    // 按段落分割
    const paragraphs = text.split(/\n\n+/);
    const segments: string[] = [];
    let currentSegment = '';

    for (const para of paragraphs) {
      const trimmed = para.trim();
      if (!trimmed) continue;

      // 如果遇到明显的标题，开始新段落
      if (this.isLikelyHeading(trimmed) && currentSegment) {
        segments.push(currentSegment);
        currentSegment = trimmed;
      } else {
        currentSegment += (currentSegment ? '\n\n' : '') + trimmed;
      }
    }

    if (currentSegment) {
      segments.push(currentSegment);
    }

    return segments;
  }
}

export default new PDFProcessor();







