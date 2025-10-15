/**
 * 主应用组件
 * 整合所有功能模块
 */

import React, { useState, useRef } from 'react';
import FileUpload from './components/FileUpload';
import MindMapView from './components/MindMapView';
import ExportPanel from './components/ExportPanel';
import AIConfigPanel from './components/AIConfigPanel';
import RealtimeGeneration from './components/RealtimeGeneration';
import pdfParser from './utils/pdfParser';
import aiProcessor, { AIConfig } from './utils/aiProcessor';
import './styles/App.css';

function App() {
  const [loading, setLoading] = useState(false);
  const [markdownContent, setMarkdownContent] = useState('');
  const [mindMapData, setMindMapData] = useState<any>(null);
  const [currentStep, setCurrentStep] = useState<'upload' | 'processing' | 'done'>('upload');
  const [processingStatus, setProcessingStatus] = useState('');
  const [progress, setProgress] = useState(0);
  const [aiConfig, setAiConfig] = useState<AIConfig>({
    apiType: 'local',
    temperature: 0.7,
    maxTokens: 3000
  });
  
  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // 处理文件选择
  const handleFileSelect = async (file: { fileName: string; fileBuffer: string }) => {
    setLoading(true);
    setCurrentStep('processing');
    setProgress(0);
    
    try {
      // 步骤1: 解析PDF (0-30%)
      setProcessingStatus('正在解析PDF文件...');
      setProgress(10);
      
      const pdfContent = await pdfParser.extractTextFromBase64(file.fileBuffer);
      setProgress(30);
      
      if (!pdfContent.text || pdfContent.text.trim().length === 0) {
        throw new Error('PDF文件内容为空或无法提取文本');
      }

      console.log('PDF解析完成，提取文本长度:', pdfContent.text.length);

      // 步骤2: AI内容提炼 (30-80%)
      setProcessingStatus('正在分析文档内容...');
      setProgress(40);
      
      // 更新AI处理器配置
      aiProcessor.setConfig(aiConfig);
      
      // 模拟AI处理进度
      const progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev < 70) return prev + 2;
          clearInterval(progressInterval);
          return prev;
        });
      }, 200);
      
      const keyPoints = await aiProcessor.extractKeyPoints(pdfContent.text);
      clearInterval(progressInterval);
      setProgress(80);
      
      console.log('AI处理完成，生成Markdown:', keyPoints);

      // 步骤3: 生成思维导图 (80-100%)
      setProcessingStatus('正在生成思维导图...');
      setProgress(90);
      
      // 设置Markdown内容
      setMarkdownContent(keyPoints);
      setProgress(100);
      
      // 短暂延迟后完成
      setTimeout(() => {
        setCurrentStep('done');
        setProcessingStatus('');
        setProgress(0);
      }, 500);

    } catch (error) {
      console.error('处理失败:', error);
      alert(`处理失败: ${(error as Error).message}`);
      setCurrentStep('upload');
      setProgress(0);
      setProcessingStatus('');
    } finally {
      setLoading(false);
    }
  };

  // 处理思维导图数据变化
  const handleMindMapDataChange = (data: any) => {
    setMindMapData(data);
  };

  // 重新开始
  const handleReset = () => {
    setMarkdownContent('');
    setMindMapData(null);
    setCurrentStep('upload');
    setProcessingStatus('');
    setProgress(0);
  };

  // 获取SVG和容器引用
  const handleMindMapRef = (svg: SVGSVGElement | null, container: HTMLDivElement | null) => {
    svgRef.current = svg;
    containerRef.current = container;
  };

  return (
    <div className="app">
      {/* 顶部标题栏 */}
      <header className="app-header">
        <div className="header-content">
          <div className="logo">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <circle cx="12" cy="12" r="3"></circle>
              <path d="M12 1v6m0 6v6m8.66-15L15.5 8.34M8.5 15.66L3.34 20.66m17.32 0L15.5 15.66M8.5 8.34L3.34 3.34"></path>
            </svg>
            <h1>PDF思维导图生成器</h1>
          </div>
          <div className="header-actions">
            {currentStep === 'done' && (
              <button className="btn-reset" onClick={handleReset}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <polyline points="23 4 23 10 17 10"></polyline>
                  <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path>
                </svg>
                重新开始
              </button>
            )}
          </div>
        </div>
      </header>

      {/* 主要内容区 */}
      <main className="app-main">
        {currentStep === 'upload' && (
          <div className="upload-section">
            <AIConfigPanel 
              onConfigChange={setAiConfig}
              initialConfig={aiConfig}
            />
            <FileUpload onFileSelect={handleFileSelect} loading={loading} />
          </div>
        )}

                {currentStep === 'processing' && (
                  <div className="processing-section">
                    <div className="processing-card">
                      <div className="processing-spinner"></div>
                      <h2>{processingStatus}</h2>
                      <p className="processing-hint">这可能需要几秒钟，请耐心等待...</p>
                      
                      {/* 实时进度条 */}
                      <div className="progress-container">
                        <div className="progress-bar">
                          <div 
                            className="progress-fill" 
                            style={{ width: `${progress}%` }}
                          ></div>
                        </div>
                        <div className="progress-text">{progress}%</div>
                      </div>
                      
                      <div className="processing-steps">
                        <div className={`step ${progress >= 30 ? 'completed' : progress >= 10 ? 'active' : ''}`}>
                          <div className="step-icon">1</div>
                          <div className="step-text">解析PDF</div>
                        </div>
                        <div className={`step ${progress >= 80 ? 'completed' : progress >= 40 ? 'active' : ''}`}>
                          <div className="step-icon">2</div>
                          <div className="step-text">AI分析</div>
                        </div>
                        <div className={`step ${progress >= 100 ? 'completed' : progress >= 90 ? 'active' : ''}`}>
                          <div className="step-icon">3</div>
                          <div className="step-text">生成导图</div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

        {currentStep === 'done' && (
          <div className="result-section">
            <div className="content-grid">
              {/* 左侧：思维导图 */}
              <div className="mindmap-section">
                <MindMapView
                  markdownContent={markdownContent}
                  onDataChange={handleMindMapDataChange}
                />
              </div>

              {/* 右侧：导出面板 */}
              <div className="sidebar-section">
                <ExportPanel
                  svgElement={svgRef.current}
                  containerElement={containerRef.current}
                  markdownContent={markdownContent}
                  mindMapData={mindMapData}
                  disabled={!mindMapData}
                />

                {/* Markdown预览 */}
                <div className="markdown-preview">
                  <h3>Markdown内容</h3>
                  <div className="markdown-content">
                    <pre>{markdownContent}</pre>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* 底部信息栏 */}
      <footer className="app-footer">
        <p>PDF思维导图生成器 v1.0.0 | 使用AI技术将PDF文档转换为可视化思维导图</p>
      </footer>
    </div>
  );
}

export default App;







