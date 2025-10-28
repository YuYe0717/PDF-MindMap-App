/**
 * 模块5: 思维导图渲染模块
 * 功能: 使用前端库渲染可视化思维导图
 * 包含: 可视化测试和试运行环节
 */

import { Transformer } from 'markmap-lib';
import { Markmap } from 'markmap-view';

export interface RenderOptions {
  duration?: number;
  nodeMinHeight?: number;
  spacingVertical?: number;
  spacingHorizontal?: number;
  autoFit?: boolean;
  colorFreezeLevel?: number;
  paddingX?: number;
  zoom?: boolean;
  pan?: boolean;
}

export interface RenderResult {
  success: boolean;
  markmap: Markmap | null;
  data: any;
  statistics: {
    totalNodes: number;
    maxDepth: number;
  };
  error?: string;
}

export class MindMapRenderer {
  private transformer: Transformer;
  private markmap: Markmap | null = null;
  private currentSVG: SVGSVGElement | null = null;

  constructor() {
    this.transformer = new Transformer();
    console.log('[思维导图渲染] 渲染器初始化完成');
  }

  /**
   * 渲染思维导图
   */
  render(
    svgElement: SVGSVGElement,
    markdownContent: string,
    options?: RenderOptions
  ): RenderResult {
    const startTime = Date.now();
    console.log('[思维导图渲染] 开始渲染...');

    try {
      // 步骤1: 转换Markdown为数据结构
      console.log('[思维导图渲染] 步骤1: 转换Markdown...');
      const { root, features } = this.transformer.transform(markdownContent);
      
      if (!root) {
        throw new Error('Markdown转换失败：未生成根节点');
      }

      console.log('[思维导图渲染] Markdown转换完成');

      // 步骤2: 配置渲染选项
      const renderOptions = this.buildRenderOptions(options);
      console.log('[思维导图渲染] 步骤2: 配置渲染选项');

      // 步骤3: 创建Markmap实例
      console.log('[思维导图渲染] 步骤3: 创建Markmap实例...');
      
      // 销毁旧实例
      if (this.markmap) {
        this.markmap.destroy();
      }

      this.markmap = Markmap.create(svgElement, renderOptions);
      this.currentSVG = svgElement;

      // 步骤4: 设置数据
      console.log('[思维导图渲染] 步骤4: 设置数据...');
      this.markmap.setData(root);
      
      // 步骤5: 适应视图
      console.log('[思维导图渲染] 步骤5: 适应视图...');
      setTimeout(() => {
        if (this.markmap) {
          this.markmap.fit();
        }
      }, 100);

      // 计算统计信息
      const statistics = this.calculateStatistics(root);

      const renderTime = Date.now() - startTime;
      console.log(`[思维导图渲染] 渲染完成! 耗时: ${renderTime}ms, 节点数: ${statistics.totalNodes}`);

      return {
        success: true,
        markmap: this.markmap,
        data: root,
        statistics
      };
    } catch (error) {
      console.error('[思维导图渲染] 错误:', error);

      return {
        success: false,
        markmap: null,
        data: null,
        statistics: {
          totalNodes: 0,
          maxDepth: 0
        },
        error: error instanceof Error ? error.message : '未知错误'
      };
    }
  }

  /**
   * 构建渲染选项
   */
  private buildRenderOptions(customOptions?: RenderOptions): any {
    // 使用默认配置，避免自定义 color 选项导致的问题
    const defaultOptions: any = {
      duration: 500,
      nodeMinHeight: 20,
      spacingVertical: 12,
      spacingHorizontal: 100,
      autoFit: true,
      paddingX: 12,
      zoom: true,
      pan: true
    };

    return { ...defaultOptions, ...customOptions };
  }

  /**
   * 计算统计信息
   */
  private calculateStatistics(data: any): {
    totalNodes: number;
    maxDepth: number;
  } {
    let totalNodes = 0;
    let maxDepth = 0;

    const traverse = (node: any, depth: number) => {
      totalNodes++;
      maxDepth = Math.max(maxDepth, depth);

      if (node.children && node.children.length > 0) {
        node.children.forEach((child: any) => traverse(child, depth + 1));
      }
    };

    if (data) {
      traverse(data, 0);
    }

    return { totalNodes, maxDepth };
  }

  /**
   * 更新数据
   */
  updateData(markdownContent: string): boolean {
    if (!this.markmap) {
      console.warn('[思维导图渲染] 未初始化，无法更新数据');
      return false;
    }

    try {
      const { root } = this.transformer.transform(markdownContent);
      this.markmap.setData(root);
      this.markmap.fit();
      console.log('[思维导图渲染] 数据更新成功');
      return true;
    } catch (error) {
      console.error('[思维导图渲染] 更新数据失败:', error);
      return false;
    }
  }

  /**
   * 适应视图
   */
  fit(): void {
    if (this.markmap) {
      this.markmap.fit();
      console.log('[思维导图渲染] 视图已适应');
    }
  }

  /**
   * 导出SVG
   */
  exportSVG(): string | null {
    if (!this.currentSVG) {
      console.warn('[思维导图渲染] 无SVG元素可导出');
      return null;
    }

    try {
      const serializer = new XMLSerializer();
      let svgString = serializer.serializeToString(this.currentSVG);

      // 添加必要的命名空间
      if (!svgString.includes('xmlns=')) {
        svgString = svgString.replace(
          '<svg',
          '<svg xmlns="http://www.w3.org/2000/svg"'
        );
      }

      console.log('[思维导图渲染] SVG导出成功');
      return svgString;
    } catch (error) {
      console.error('[思维导图渲染] SVG导出失败:', error);
      return null;
    }
  }

  /**
   * 销毁实例
   */
  destroy(): void {
    if (this.markmap) {
      this.markmap.destroy();
      this.markmap = null;
      this.currentSVG = null;
      console.log('[思维导图渲染] 实例已销毁');
    }
  }

  /**
   * 测试渲染
   */
  testRender(svgElement: SVGSVGElement): boolean {
    const testMarkdown = `# 测试思维导图

## 分支1
- 要点1
- 要点2

## 分支2
- 要点3
- 要点4`;

    console.log('[思维导图渲染] 开始测试渲染...');
    const result = this.render(svgElement, testMarkdown);

    if (result.success) {
      console.log('[思维导图渲染] ✅ 测试渲染成功');
      return true;
    } else {
      console.error('[思维导图渲染] ❌ 测试渲染失败:', result.error);
      return false;
    }
  }

  /**
   * 验证渲染结果
   */
  validateResult(result: RenderResult): {
    isValid: boolean;
    issues: string[];
  } {
    const issues: string[] = [];

    if (!result.success) {
      issues.push('渲染失败');
    }

    if (!result.markmap) {
      issues.push('未创建Markmap实例');
    }

    if (!result.data) {
      issues.push('未生成数据');
    }

    if (result.statistics.totalNodes === 0) {
      issues.push('节点数为0');
    }

    if (result.statistics.maxDepth === 0) {
      issues.push('最大深度为0');
    }

    return {
      isValid: issues.length === 0,
      issues
    };
  }

  /**
   * 获取当前实例
   */
  getInstance(): Markmap | null {
    return this.markmap;
  }

  /**
   * 获取当前SVG
   */
  getCurrentSVG(): SVGSVGElement | null {
    return this.currentSVG;
  }
}

// 导出单例
export default new MindMapRenderer();










