/**
 * 导出功能模块
 * 支持将思维导图导出为多种格式
 */

import html2canvas from 'html2canvas';

export interface ExportOptions {
  format: 'png' | 'svg' | 'markdown' | 'json' | 'pdf';
  fileName?: string;
  quality?: number;
}

export class ExportManager {
  /**
   * 导出为Markdown格式
   */
  async exportToMarkdown(markdownContent: string, fileName: string = 'mindmap.md'): Promise<void> {
    try {
      if (window.electronAPI) {
        // Electron环境
        await window.electronAPI.saveFile({
          defaultPath: fileName,
          filters: [{ name: 'Markdown文件', extensions: ['md'] }],
          content: markdownContent
        });
      } else {
        // Web环境
        this.downloadFile(markdownContent, fileName, 'text/markdown');
      }
    } catch (error) {
      console.error('导出Markdown失败:', error);
      throw error;
    }
  }

  /**
   * 导出为SVG格式
   */
  async exportToSVG(svgElement: SVGSVGElement, fileName: string = 'mindmap.svg'): Promise<void> {
    try {
      const serializer = new XMLSerializer();
      let svgString = serializer.serializeToString(svgElement);

      // 添加CSS样式
      const style = this.getSVGStyles();
      svgString = svgString.replace('<svg', `<svg${style}`);

      // 添加XML声明和命名空间
      const fullSVG = `<?xml version="1.0" encoding="UTF-8"?>\n${svgString}`;

      if (window.electronAPI) {
        await window.electronAPI.saveFile({
          defaultPath: fileName,
          filters: [{ name: 'SVG图片', extensions: ['svg'] }],
          content: fullSVG
        });
      } else {
        this.downloadFile(fullSVG, fileName, 'image/svg+xml');
      }
    } catch (error) {
      console.error('导出SVG失败:', error);
      throw error;
    }
  }

  /**
   * 导出为PNG图片
   */
  async exportToPNG(
    element: HTMLElement,
    fileName: string = 'mindmap.png',
    quality: number = 1.0
  ): Promise<void> {
    try {
      const canvas = await html2canvas(element, {
        backgroundColor: '#ffffff',
        scale: 2, // 提高分辨率
        logging: false,
        useCORS: true
      });

      // 转换为Blob
      canvas.toBlob(async (blob) => {
        if (!blob) {
          throw new Error('Canvas转换失败');
        }

        const electronAPI = window.electronAPI;
        if (electronAPI) {
          // Electron环境：转换为base64
          const reader = new FileReader();
          reader.onloadend = async () => {
            const base64data = reader.result as string;
            const base64Content = base64data.split(',')[1];
            
            await electronAPI.saveFile({
              defaultPath: fileName,
              filters: [{ name: 'PNG图片', extensions: ['png'] }],
              content: base64Content
            });
          };
          reader.readAsDataURL(blob);
        } else {
          // Web环境
          const url = URL.createObjectURL(blob);
          this.downloadURL(url, fileName);
          URL.revokeObjectURL(url);
        }
      }, 'image/png', quality);
    } catch (error) {
      console.error('导出PNG失败:', error);
      throw error;
    }
  }

  /**
   * 导出为JSON格式
   */
  async exportToJSON(data: any, fileName: string = 'mindmap.json'): Promise<void> {
    try {
      const jsonString = JSON.stringify(data, null, 2);

      if (window.electronAPI) {
        await window.electronAPI.saveFile({
          defaultPath: fileName,
          filters: [{ name: 'JSON文件', extensions: ['json'] }],
          content: jsonString
        });
      } else {
        this.downloadFile(jsonString, fileName, 'application/json');
      }
    } catch (error) {
      console.error('导出JSON失败:', error);
      throw error;
    }
  }

  /**
   * 导出为PDF格式
   */
  async exportToPDF(element: HTMLElement, fileName: string = 'mindmap.pdf'): Promise<void> {
    try {
      // 先转换为高质量PNG
      const canvas = await html2canvas(element, {
        backgroundColor: '#ffffff',
        scale: 3,
        logging: false,
        useCORS: true
      });

      // 保留imgData以备将来使用jsPDF时使用
      // const imgData = canvas.toDataURL('image/png');

      // 在Electron环境中，可以使用更复杂的PDF生成库
      // 这里提供一个简单的实现建议
      console.warn('PDF导出功能需要额外的库支持，建议使用jsPDF');
      console.log('Canvas尺寸:', canvas.width, 'x', canvas.height);
      
      // 临时方案：导出为PNG
      await this.exportToPNG(element, fileName.replace('.pdf', '.png'));
    } catch (error) {
      console.error('导出PDF失败:', error);
      throw error;
    }
  }

  /**
   * 批量导出
   */
  async exportAll(
    svgElement: SVGSVGElement,
    containerElement: HTMLElement,
    markdownContent: string,
    jsonData: any,
    baseName: string = 'mindmap'
  ): Promise<void> {
    try {
      await this.exportToMarkdown(markdownContent, `${baseName}.md`);
      await this.exportToSVG(svgElement, `${baseName}.svg`);
      await this.exportToPNG(containerElement, `${baseName}.png`);
      await this.exportToJSON(jsonData, `${baseName}.json`);
    } catch (error) {
      console.error('批量导出失败:', error);
      throw error;
    }
  }

  /**
   * 下载文件（Web环境）
   */
  private downloadFile(content: string, fileName: string, mimeType: string): void {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    this.downloadURL(url, fileName);
    URL.revokeObjectURL(url);
  }

  /**
   * 下载URL（Web环境）
   */
  private downloadURL(url: string, fileName: string): void {
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  /**
   * 获取SVG样式
   */
  private getSVGStyles(): string {
    return ` style="background-color: white;"`;
  }

  /**
   * 复制到剪贴板
   */
  async copyToClipboard(content: string, type: 'text' | 'image' = 'text'): Promise<void> {
    try {
      if (type === 'text') {
        await navigator.clipboard.writeText(content);
      } else {
        // 图片复制需要转换为Blob
        const blob = new Blob([content], { type: 'image/png' });
        await navigator.clipboard.write([
          new ClipboardItem({ 'image/png': blob })
        ]);
      }
    } catch (error) {
      console.error('复制到剪贴板失败:', error);
      throw error;
    }
  }

  /**
   * 获取导出格式的MIME类型
   */
  getMimeType(format: string): string {
    const mimeTypes: { [key: string]: string } = {
      png: 'image/png',
      svg: 'image/svg+xml',
      markdown: 'text/markdown',
      md: 'text/markdown',
      json: 'application/json',
      pdf: 'application/pdf'
    };

    return mimeTypes[format.toLowerCase()] || 'application/octet-stream';
  }
}

// 导出默认单例实例
export default new ExportManager();







