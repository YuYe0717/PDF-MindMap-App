/**
 * 思维导图展示组件
 * 使用Markmap渲染可交互的思维导图
 */

import React, { useEffect, useRef, useState } from 'react';
import { MindMapGenerator } from '../utils/mindMapGenerator';
import '../styles/MindMapView.css';

interface MindMapViewProps {
  markdownContent: string;
  onDataChange?: (data: any) => void;
}

const MindMapView: React.FC<MindMapViewProps> = ({ markdownContent, onDataChange }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [generator] = useState(() => new MindMapGenerator());
  const [statistics, setStatistics] = useState({
    totalNodes: 0,
    maxDepth: 0,
    branches: 0
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (!markdownContent) return;

    try {
      setIsLoading(true);
      setError('');

      console.log('开始生成思维导图，Markdown内容:', markdownContent);

      // 生成思维导图数据
      const { root, features } = generator.generateFromMarkdown(markdownContent);
      
      console.log('思维导图数据生成完成:', { root, features });

      // 渲染到SVG
      if (svgRef.current) {
        generator.renderToSVG(svgRef.current, root, {
          duration: 800,
          nodeMinHeight: 20,
          spacingVertical: 12,
          spacingHorizontal: 100,
          autoFit: true,
          paddingX: 12,
          zoom: true,
          pan: true,
          color: [
            '#2563eb', '#dc2626', '#059669', '#7c3aed', '#ea580c',
            '#0891b2', '#be123c', '#166534', '#7c2d12', '#1e40af'
          ]
        });

        // 通知父组件数据变化
        if (onDataChange) {
          onDataChange({ root, features });
        }

        // 计算统计信息
        const tree = generator.markdownToTree(markdownContent);
        const stats = generator.getStatistics(tree);
        setStatistics(stats);

        console.log('思维导图渲染完成:', { root, features, stats });
      } else {
        console.warn('SVG元素未准备好');
      }

      setIsLoading(false);
    } catch (err) {
      console.error('渲染思维导图失败:', err);
      setError(`渲染思维导图失败: ${(err as Error).message}`);
      setIsLoading(false);
    }

    // 清理函数
    return () => {
      generator.destroy();
    };
  }, [markdownContent, generator, onDataChange]);

  // 适应视图
  const handleFit = () => {
    generator.fit();
  };

  // 缩放控制
  const handleZoom = (direction: 'in' | 'out') => {
    const svg = svgRef.current;
    if (!svg) return;

    const currentViewBox = svg.getAttribute('viewBox')?.split(' ').map(Number) || [0, 0, 800, 600];
    const scale = direction === 'in' ? 0.8 : 1.2;

    const newViewBox = [
      currentViewBox[0],
      currentViewBox[1],
      currentViewBox[2] * scale,
      currentViewBox[3] * scale
    ];

    svg.setAttribute('viewBox', newViewBox.join(' '));
  };

  return (
    <div className="mindmap-container" ref={containerRef}>
      {/* 工具栏 */}
      <div className="mindmap-toolbar">
        <div className="toolbar-left">
          <h3>思维导图</h3>
          {statistics.totalNodes > 0 && (
            <div className="statistics">
              <span className="stat-item">
                <span className="stat-label">节点：</span>
                <span className="stat-value">{statistics.totalNodes}</span>
              </span>
              <span className="stat-item">
                <span className="stat-label">深度：</span>
                <span className="stat-value">{statistics.maxDepth}</span>
              </span>
              <span className="stat-item">
                <span className="stat-label">分支：</span>
                <span className="stat-value">{statistics.branches}</span>
              </span>
            </div>
          )}
        </div>

        <div className="toolbar-right">
          <button className="toolbar-btn" onClick={() => handleZoom('in')} title="放大">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <circle cx="11" cy="11" r="8"></circle>
              <path d="M21 21l-4.35-4.35M11 8v6M8 11h6"></path>
            </svg>
          </button>
          <button className="toolbar-btn" onClick={() => handleZoom('out')} title="缩小">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <circle cx="11" cy="11" r="8"></circle>
              <path d="M21 21l-4.35-4.35M8 11h6"></path>
            </svg>
          </button>
          <button className="toolbar-btn" onClick={handleFit} title="适应视图">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
            </svg>
          </button>
        </div>
      </div>

      {/* SVG画布 */}
      <div className="mindmap-canvas">
        {isLoading && (
          <div className="loading-overlay">
            <div className="spinner"></div>
            <p>正在生成思维导图...</p>
          </div>
        )}

        {error && (
          <div className="error-overlay">
            <p>{error}</p>
          </div>
        )}

        {!markdownContent && !isLoading && !error && (
          <div className="empty-state">
            <svg width="100" height="100" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
            <h3>还没有思维导图</h3>
            <p>请先上传PDF文件并生成思维导图</p>
          </div>
        )}

        <svg
          ref={svgRef}
          className="mindmap-svg"
          style={{ width: '100%', height: '100%' }}
        ></svg>
      </div>

      {/* 使用说明 */}
      <div className="mindmap-hints">
        <p>💡 提示：使用鼠标拖拽移动视图，滚轮缩放，点击节点展开/折叠</p>
      </div>
    </div>
  );
};

export default MindMapView;







