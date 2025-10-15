import React, { useState, useEffect } from 'react';
import './RealtimeGeneration.css';

interface RealtimeGenerationProps {
  isGenerating: boolean;
  progress: number;
  currentStep: string;
  estimatedTime?: number;
}

export const RealtimeGeneration: React.FC<RealtimeGenerationProps> = ({
  isGenerating,
  progress,
  currentStep,
  estimatedTime
}) => {
  const [dots, setDots] = useState('');
  const [showProgress, setShowProgress] = useState(false);

  // 动态点动画
  useEffect(() => {
    if (!isGenerating) {
      setDots('');
      return;
    }

    const interval = setInterval(() => {
      setDots(prev => {
        if (prev.length >= 3) return '';
        return prev + '.';
      });
    }, 500);

    return () => clearInterval(interval);
  }, [isGenerating]);

  // 显示进度条
  useEffect(() => {
    if (isGenerating && progress > 0) {
      setShowProgress(true);
    } else {
      setTimeout(() => setShowProgress(false), 500);
    }
  }, [isGenerating, progress]);

  if (!isGenerating) return null;

  return (
    <div className="realtime-generation">
      <div className="generation-overlay">
        <div className="generation-card">
          <div className="generation-header">
            <div className="generation-icon">
              <div className="brain-animation">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-6.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 1.98-3A2.5 2.5 0 0 1 9.5 2Z"/>
                  <path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-6.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-1.98-3A2.5 2.5 0 0 0 14.5 2Z"/>
                </svg>
              </div>
            </div>
            <h2>AI正在生成思维导图</h2>
          </div>

          <div className="generation-content">
            <div className="current-step">
              <span className="step-label">当前步骤：</span>
              <span className="step-text">{currentStep}{dots}</span>
            </div>

            {showProgress && (
              <div className="progress-section">
                <div className="progress-bar">
                  <div 
                    className="progress-fill"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <span className="progress-text">{Math.round(progress)}%</span>
              </div>
            )}

            <div className="generation-tips">
              <h4>💡 AI正在做什么：</h4>
              <ul>
                <li>📖 分析PDF文档结构和内容</li>
                <li>🧠 提取关键信息和主题</li>
                <li>🌳 构建逻辑层级关系</li>
                <li>🎨 生成可视化思维导图</li>
              </ul>
            </div>

            {estimatedTime && (
              <div className="estimated-time">
                <span>预计剩余时间：{estimatedTime}秒</span>
              </div>
            )}

            <div className="generation-status">
              <div className="status-indicator">
                <div className="pulse-dot"></div>
                <span>AI处理中...</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RealtimeGeneration;
