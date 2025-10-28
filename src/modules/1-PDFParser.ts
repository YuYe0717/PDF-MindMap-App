/**
 * 模块1: PDF文本解析模块
 * 功能: 解析PDF文本并提取内容
 * 包含: 可视化测试和试运行环节
 */

// 使用兼容性更好的导入方式
import * as pdfjsLib from 'pdfjs-dist';

// 配置PDF.js worker - 使用CDN确保可用性
if (typeof window !== 'undefined') {
  const pdfjsVersion = '3.11.174';
  (pdfjsLib as any).GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsVersion}/pdf.worker.min.js`;
  console.log('[PDF模块] Worker配置完成');
}

const getDocument = (pdfjsLib as any).getDocument;

export interface PDFParseResult {
  success: boolean;
  text: string;
  numPages: number;
  metadata?: any;
  error?: string;
  debug?: {
    fileName?: string;
    fileSize?: number;
    parseTime?: number;
  };
}

export class PDFParser {
  /**
   * 主要解析方法
   */
  async parse(file: File | ArrayBuffer | Uint8Array): Promise<PDFParseResult> {
    const startTime = Date.now();
    
    try {
      let pdfData: Uint8Array;
      let fileName = '';
      let fileSize = 0;

      // 处理不同类型的输入
      if (file instanceof File) {
        fileName = file.name;
        fileSize = file.size;
        const arrayBuffer = await file.arrayBuffer();
        pdfData = new Uint8Array(arrayBuffer);
      } else if (file instanceof ArrayBuffer) {
        fileSize = file.byteLength;
        pdfData = new Uint8Array(file);
      } else {
        fileSize = file.length;
        pdfData = file;
      }

      console.log(`[PDF解析] 开始解析文件: ${fileName}, 大小: ${fileSize} bytes`);

      // 加载PDF文档
      const loadingTask = getDocument({ data: pdfData });
      const pdf = await loadingTask.promise;

      const numPages = pdf.numPages;
      const metadata = await pdf.getMetadata().catch(() => null);
      
      console.log(`[PDF解析] 文档信息: 共 ${numPages} 页`);

      // 提取所有页面的文本
      let fullText = '';
      for (let pageNum = 1; pageNum <= numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const textContent = await page.getTextContent();
        
        const pageText = textContent.items
          .map((item: any) => item.str)
          .join(' ');

        fullText += pageText + '\n\n';
        
        console.log(`[PDF解析] 已解析第 ${pageNum}/${numPages} 页`);
      }

      const parseTime = Date.now() - startTime;
      console.log(`[PDF解析] 解析完成! 耗时: ${parseTime}ms, 文本长度: ${fullText.length}`);

      return {
        success: true,
        text: fullText.trim(),
        numPages,
        metadata: metadata?.info,
        debug: {
          fileName,
          fileSize,
          parseTime
        }
      };
    } catch (error) {
      const parseTime = Date.now() - startTime;
      console.error('[PDF解析] 错误:', error);
      
      return {
        success: false,
        text: '',
        numPages: 0,
        error: error instanceof Error ? error.message : '未知错误',
        debug: {
          parseTime
        }
      };
    }
  }

  /**
   * 从Base64编码解析
   */
  async parseFromBase64(base64: string): Promise<PDFParseResult> {
    try {
      console.log('[PDF解析] 开始Base64解码...');
      
      // 验证Base64字符串
      if (!base64 || base64.trim().length === 0) {
        throw new Error('Base64字符串为空');
      }

      // 解码Base64
      const binary = atob(base64);
      console.log(`[PDF解析] Base64解码成功，二进制长度: ${binary.length}`);
      
      // 转换为Uint8Array
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      
      console.log(`[PDF解析] Uint8Array创建成功，前4字节: ${Array.from(bytes.slice(0, 4)).map(b => b.toString(16)).join(' ')}`);
      
      // 验证PDF文件头
      const header = String.fromCharCode(...bytes.slice(0, 5));
      if (!header.startsWith('%PDF')) {
        throw new Error(`无效的PDF文件头: ${header}`);
      }
      
      console.log('[PDF解析] PDF文件头验证通过');
      
      return await this.parse(bytes);
    } catch (error) {
      console.error('[PDF解析] Base64解码失败:', error);
      return {
        success: false,
        text: '',
        numPages: 0,
        error: 'Base64解码失败: ' + (error instanceof Error ? error.message : '未知错误')
      };
    }
  }

  /**
   * 测试方法 - 验证解析结果
   */
  validateResult(result: PDFParseResult): {
    isValid: boolean;
    issues: string[];
  } {
    const issues: string[] = [];

    if (!result.success) {
      issues.push('解析失败');
    }

    if (!result.text || result.text.trim().length === 0) {
      issues.push('未提取到文本内容');
    }

    if (result.numPages === 0) {
      issues.push('页数为0');
    }

    if (result.text && result.text.length < 50) {
      issues.push('文本内容过短（<50字符），可能解析不完整');
    }

    return {
      isValid: issues.length === 0,
      issues
    };
  }
}

// 导出单例
export default new PDFParser();

