/**
 * 思维导图生成模块
 * 负责将Markdown内容转换为可视化的思维导图
 */

import { Transformer } from 'markmap-lib';
import { Markmap } from 'markmap-view';

export interface MindMapOptions {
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

export interface MindMapData {
  content: string;
  type: string;
  payload?: any;
  children?: MindMapData[];
}

class MindMapGenerator {
  private transformer: Transformer;
  private markmap: Markmap | null;

  constructor() {
    this.markmap = null;
    this.transformer = new Transformer();
  }

  /**
   * 从Markdown生成思维导图数据
   */
  generateFromMarkdown(markdownText: string): { root: any; features: any } {
    try {
      const { root, features } = this.transformer.transform(markdownText);
      return { root, features };
    } catch (error) {
      console.error('Markdown转换错误:', error);
      // 返回一个基本的结构
      return {
        root: {
          type: 'heading',
          depth: 0,
          content: '解析错误',
          children: [
            {
              type: 'heading',
              depth: 1,
              content: '无法解析Markdown内容',
              children: []
            }
          ]
        },
        features: {}
      };
    }
  }

  /**
   * 渲染思维导图到SVG容器
   */
  renderToSVG(
    svgElement: SVGSVGElement,
    data: any,
    options?: MindMapOptions
  ): Markmap {
    // 销毁旧实例
    if (this.markmap) {
      try {
        this.markmap.destroy();
      } catch (e) {
        console.warn('销毁旧实例时出错:', e);
      }
    }

    // 简化的配置，避免潜在问题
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

    const mergedOptions = { ...defaultOptions, ...options };

    try {
      // 创建Markmap实例
      this.markmap = Markmap.create(svgElement, mergedOptions);
      
      // 设置数据
      if (data) {
        this.markmap.setData(data);
      }
      
      // 适应视图
      setTimeout(() => {
        if (this.markmap) {
          this.markmap.fit();
        }
      }, 100);
      
      return this.markmap;
    } catch (error) {
      console.error('[思维导图渲染] 创建实例失败:', error);
      throw error;
    }
  }

  /**
   * 更新思维导图数据
   */
  updateData(data: any): void {
    if (this.markmap) {
      this.markmap.setData(data);
      this.markmap.fit();
    }
  }

  /**
   * 适应视图大小
   */
  fit(): void {
    if (this.markmap) {
      this.markmap.fit();
    }
  }

  /**
   * 销毁思维导图实例
   */
  destroy(): void {
    if (this.markmap) {
      this.markmap.destroy();
      this.markmap = null;
    }
  }

  /**
   * 导出SVG字符串
   */
  exportSVG(svgElement: SVGSVGElement): string {
    const serializer = new XMLSerializer();
    let svgString = serializer.serializeToString(svgElement);

    // 添加必要的命名空间
    if (!svgString.includes('xmlns=')) {
      svgString = svgString.replace(
        '<svg',
        '<svg xmlns="http://www.w3.org/2000/svg"'
      );
    }

    return svgString;
  }

  /**
   * 将Markdown转换为简单的树形结构
   */
  markdownToTree(markdown: string): MindMapData {
    const lines = markdown.split('\n').filter(line => line.trim());
    const root: MindMapData = {
      content: '根节点',
      type: 'root',
      children: []
    };

    const stack: Array<{ node: MindMapData; level: number }> = [
      { node: root, level: 0 }
    ];

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;

      // 识别标题级别
      const headingMatch = trimmed.match(/^(#+)\s+(.+)$/);
      if (headingMatch) {
        const level = headingMatch[1].length;
        const content = headingMatch[2];

        const newNode: MindMapData = {
          content,
          type: 'heading',
          children: []
        };

        // 找到合适的父节点
        while (stack.length > 0 && stack[stack.length - 1].level >= level) {
          stack.pop();
        }

        if (stack.length > 0) {
          const parent = stack[stack.length - 1].node;
          if (!parent.children) {
            parent.children = [];
          }
          parent.children.push(newNode);
        }

        stack.push({ node: newNode, level });
      }
      // 识别列表项
      else if (trimmed.match(/^[-*•]\s+(.+)$/)) {
        const content = trimmed.replace(/^[-*•]\s+/, '');
        const newNode: MindMapData = {
          content,
          type: 'listItem',
          children: []
        };

        if (stack.length > 0) {
          const parent = stack[stack.length - 1].node;
          if (!parent.children) {
            parent.children = [];
          }
          parent.children.push(newNode);
        }
      }
    }

    return root;
  }

  /**
   * 获取思维导图统计信息
   */
  getStatistics(data: MindMapData): {
    totalNodes: number;
    maxDepth: number;
    branches: number;
  } {
    let totalNodes = 0;
    let maxDepth = 0;
    let branches = 0;

    const traverse = (node: MindMapData, depth: number) => {
      totalNodes++;
      maxDepth = Math.max(maxDepth, depth);

      if (node.children && node.children.length > 0) {
        branches += node.children.length;
        node.children.forEach(child => traverse(child, depth + 1));
      }
    };

    traverse(data, 0);

    return { totalNodes, maxDepth, branches };
  }

  /**
   * 优化思维导图布局
   */
  optimizeLayout(data: MindMapData, maxChildrenPerNode: number = 7): MindMapData {
    const optimize = (node: MindMapData): MindMapData => {
      if (!node.children || node.children.length === 0) {
        return node;
      }

      // 如果子节点过多，进行分组
      if (node.children.length > maxChildrenPerNode) {
        const groupSize = Math.ceil(node.children.length / maxChildrenPerNode);
        const newChildren: MindMapData[] = [];

        for (let i = 0; i < node.children.length; i += groupSize) {
          const group = node.children.slice(i, i + groupSize);
          if (group.length === 1) {
            newChildren.push(optimize(group[0]));
          } else {
            newChildren.push({
              content: `分组 ${Math.floor(i / groupSize) + 1}`,
              type: 'group',
              children: group.map(optimize)
            });
          }
        }

        return { ...node, children: newChildren };
      }

      return { ...node, children: node.children.map(optimize) };
    };

    return optimize(data);
  }
}

// 导出默认单例实例
export default new MindMapGenerator();







