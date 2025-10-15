/**
 * 导出面板组件
 * 提供多种格式的导出功能
 */

import React, { useState } from 'react';
import { ExportManager } from '../utils/exportUtils';
import '../styles/ExportPanel.css';

interface ExportPanelProps {
  svgElement: SVGSVGElement | null;
  containerElement: HTMLElement | null;
  markdownContent: string;
  mindMapData: any;
  disabled?: boolean;
}

const ExportPanel: React.FC<ExportPanelProps> = ({
  svgElement,
  containerElement,
  markdownContent,
  mindMapData,
  disabled = false
}) => {
  const [exportManager] = useState(() => new ExportManager());
  const [exporting, setExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState<{
    type: 'success' | 'error' | '';
    message: string;
  }>({ type: '', message: '' });

  // 导出为特定格式
  const handleExport = async (format: 'png' | 'svg' | 'markdown' | 'json') => {
    if (disabled) return;

    setExporting(true);
    setExportStatus({ type: '', message: '' });

    try {
      switch (format) {
        case 'png':
          if (!containerElement) throw new Error('容器元素不存在');
          await exportManager.exportToPNG(containerElement, 'mindmap.png');
          break;

        case 'svg':
          if (!svgElement) throw new Error('SVG元素不存在');
          await exportManager.exportToSVG(svgElement, 'mindmap.svg');
          break;

        case 'markdown':
          if (!markdownContent) throw new Error('Markdown内容为空');
          await exportManager.exportToMarkdown(markdownContent, 'mindmap.md');
          break;

        case 'json':
          if (!mindMapData) throw new Error('思维导图数据为空');
          await exportManager.exportToJSON(mindMapData, 'mindmap.json');
          break;
      }

      setExportStatus({
        type: 'success',
        message: `成功导出为${format.toUpperCase()}格式`
      });
    } catch (error) {
      console.error('导出失败:', error);
      setExportStatus({
        type: 'error',
        message: `导出失败: ${(error as Error).message}`
      });
    } finally {
      setExporting(false);
      // 3秒后清除状态消息
      setTimeout(() => {
        setExportStatus({ type: '', message: '' });
      }, 3000);
    }
  };

  // 批量导出
  const handleExportAll = async () => {
    if (disabled || !svgElement || !containerElement) return;

    setExporting(true);
    setExportStatus({ type: '', message: '' });

    try {
      await exportManager.exportAll(
        svgElement,
        containerElement,
        markdownContent,
        mindMapData,
        'mindmap'
      );

      setExportStatus({
        type: 'success',
        message: '成功导出所有格式'
      });
    } catch (error) {
      console.error('批量导出失败:', error);
      setExportStatus({
        type: 'error',
        message: `批量导出失败: ${(error as Error).message}`
      });
    } finally {
      setExporting(false);
      setTimeout(() => {
        setExportStatus({ type: '', message: '' });
      }, 3000);
    }
  };

  // 复制Markdown到剪贴板
  const handleCopyMarkdown = async () => {
    if (disabled || !markdownContent) return;

    try {
      await exportManager.copyToClipboard(markdownContent);
      setExportStatus({
        type: 'success',
        message: '已复制到剪贴板'
      });
      setTimeout(() => {
        setExportStatus({ type: '', message: '' });
      }, 2000);
    } catch (error) {
      console.error('复制失败:', error);
      setExportStatus({
        type: 'error',
        message: '复制失败，请重试'
      });
    }
  };

  return (
    <div className={`export-panel ${disabled ? 'disabled' : ''}`}>
      <div className="export-header">
        <h3>导出选项</h3>
        {exportStatus.message && (
          <div className={`export-status ${exportStatus.type}`}>
            {exportStatus.message}
          </div>
        )}
      </div>

      <div className="export-options">
        {/* PNG图片 */}
        <div className="export-option">
          <button
            className="export-btn"
            onClick={() => handleExport('png')}
            disabled={disabled || exporting}
          >
            <div className="btn-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                <circle cx="8.5" cy="8.5" r="1.5"></circle>
                <polyline points="21 15 16 10 5 21"></polyline>
              </svg>
            </div>
            <div className="btn-content">
              <h4>PNG图片</h4>
              <p>高质量位图格式</p>
            </div>
          </button>
        </div>

        {/* SVG矢量图 */}
        <div className="export-option">
          <button
            className="export-btn"
            onClick={() => handleExport('svg')}
            disabled={disabled || exporting}
          >
            <div className="btn-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
                <polyline points="2 17 12 22 22 17"></polyline>
                <polyline points="2 12 12 17 22 12"></polyline>
              </svg>
            </div>
            <div className="btn-content">
              <h4>SVG矢量图</h4>
              <p>可无限缩放</p>
            </div>
          </button>
        </div>

        {/* Markdown */}
        <div className="export-option">
          <button
            className="export-btn"
            onClick={() => handleExport('markdown')}
            disabled={disabled || exporting}
          >
            <div className="btn-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
                <line x1="16" y1="13" x2="8" y2="13"></line>
                <line x1="16" y1="17" x2="8" y2="17"></line>
                <polyline points="10 9 9 9 8 9"></polyline>
              </svg>
            </div>
            <div className="btn-content">
              <h4>Markdown</h4>
              <p>纯文本格式</p>
            </div>
          </button>
        </div>

        {/* JSON */}
        <div className="export-option">
          <button
            className="export-btn"
            onClick={() => handleExport('json')}
            disabled={disabled || exporting}
          >
            <div className="btn-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <polyline points="16 18 22 12 16 6"></polyline>
                <polyline points="8 6 2 12 8 18"></polyline>
              </svg>
            </div>
            <div className="btn-content">
              <h4>JSON数据</h4>
              <p>结构化数据</p>
            </div>
          </button>
        </div>
      </div>

      {/* 快捷操作 */}
      <div className="export-actions">
        <button
          className="action-btn primary"
          onClick={handleExportAll}
          disabled={disabled || exporting}
        >
          {exporting ? '导出中...' : '导出全部格式'}
        </button>

        <button
          className="action-btn secondary"
          onClick={handleCopyMarkdown}
          disabled={disabled || exporting}
        >
          复制Markdown
        </button>
      </div>

      {/* 说明 */}
      <div className="export-hints">
        <p>💡 提示：导出的文件将保存到您选择的位置</p>
      </div>
    </div>
  );
};

export default ExportPanel;







