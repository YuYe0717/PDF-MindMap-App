  /**
 * 主应用组件（新架构）
 * 集成所有模块，实现完整的流程
 */

import React, { useState, useRef } from 'react';
import PDFParser from './modules/1-PDFParser';
import TextPreprocessor from './modules/2-TextPreprocessor';
import PromptBuilder, { AIConfig } from './modules/3-PromptBuilder';
import ResponseParser from './modules/4-ResponseParser';
import MindMapRenderer from './modules/5-MindMapRenderer';
import AIConfigPanel from './components/AIConfigPanel';
import ExportPanel from './components/ExportPanel';
import './styles/App.css';

type Step = 'upload' | 'processing' | 'done';

interface ProcessingStep {
  name: string;
  status: 'pending' | 'running' | 'success' | 'error';
  message: string;
  progress: number;
}

function App() {
  const [currentStep, setCurrentStep] = useState<Step>('upload');
  const [loading, setLoading] = useState(false);
  const [markdownContent, setMarkdownContent] = useState('');
  const [editableMarkdown, setEditableMarkdown] = useState('');
  const [mindMapData, setMindMapData] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [manualMarkdown, setManualMarkdown] = useState('');
  const [selectedFileName, setSelectedFileName] = useState('');
  const [highlightedLine, setHighlightedLine] = useState(-1);
  
  const [processingSteps, setProcessingSteps] = useState<ProcessingStep[]>([
    { name: '解析PDF文本', status: 'pending', message: '等待开始...', progress: 0 },
    { name: '预处理文本', status: 'pending', message: '等待开始...', progress: 0 },
    { name: '构建提示词并调用API', status: 'pending', message: '等待开始...', progress: 0 },
    { name: '解析模型响应', status: 'pending', message: '等待开始...', progress: 0 },
    { name: '渲染思维导图', status: 'pending', message: '等待开始...', progress: 0 }
  ]);

  const [aiConfig, setAiConfig] = useState<AIConfig>({
    apiType: 'local',
    temperature: 0.7,
    maxTokens: 3000
  });

  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const markdownEditorRef = useRef<HTMLTextAreaElement | null>(null);

  const updateStep = (index: number, updates: Partial<ProcessingStep>) => {
    setProcessingSteps(prev => {
      const newSteps = [...prev];
      newSteps[index] = { ...newSteps[index], ...updates };
      return newSteps;
    });
  };

  // 同步 editableMarkdown 到 markdownContent
  React.useEffect(() => {
    if (!editableMarkdown && markdownContent) {
      setEditableMarkdown(markdownContent);
    }
  }, [markdownContent]);

  // 处理 Markdown 编辑
  const handleMarkdownChange = (newContent: string) => {
    setEditableMarkdown(newContent);
  };

  // 应用编辑内容到思维导图
  const applyMarkdownChanges = () => {
    if (!svgRef.current || !editableMarkdown) return;

    try {
      const renderResult = MindMapRenderer.render(svgRef.current, editableMarkdown);
      const renderValidation = MindMapRenderer.validateResult(renderResult);

      if (!renderResult.success || !renderValidation.isValid) {
        console.warn('编辑后的 Markdown 渲染失败:', renderValidation.issues);
        return;
      }

      setMindMapData(renderResult.data);
      setMarkdownContent(editableMarkdown);
      setIsEditing(false);
      console.log('Markdown 编辑已应用');
    } catch (error) {
      console.error('应用 Markdown 编辑失败:', error);
    }
  };

  // 处理键盘快捷键
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.ctrlKey && e.key === 's') {
      e.preventDefault();
      applyMarkdownChanges();
    } else if (e.key === 'Escape') {
      setIsEditing(false);
      setEditableMarkdown(markdownContent);
    }
  };

  // 使用useEffect来处理思维导图的渲染，确保在DOM更新后执行
  React.useEffect(() => {
    // 当流程进入processing/done阶段、Markdown内容就绪时执行
    if ((currentStep === 'processing' || currentStep === 'done') && markdownContent) {
      console.log('[useEffect] 检测到渲染条件，开始渲染思维导图...');
      
      let retryCount = 0;
      const maxRetries = 10;
      
      // 检查并等待 SVG 容器准备就绪
      const tryRender = () => {
        if (!svgRef.current) {
          retryCount++;
          if (retryCount >= maxRetries) {
            console.error('[useEffect] SVG 容器一直未准备好，停止重试');
            if (currentStep === 'done') {
              updateStep(4, { 
                status: 'error', 
                message: '❌ 渲染失败: SVG 容器未找到',
                progress: 0
              });
            }
            return;
          }
          console.warn(`[useEffect] SVG 容器未准备好，延迟重试... (${retryCount}/${maxRetries})`);
          setTimeout(tryRender, 200);
          return;
        }

        if (svgRef.current && markdownContent) {
          try {
            console.log('[useEffect] 调用渲染器，Markdown 长度:', markdownContent.length);
            console.log('[useEffect] Markdown 预览:', markdownContent.substring(0, 100));
            
            // 调用渲染器
            const renderResult = MindMapRenderer.render(svgRef.current, markdownContent);
            console.log('[useEffect] 渲染结果:', renderResult);
            
            const renderValidation = MindMapRenderer.validateResult(renderResult);
            console.log('[useEffect] 验证结果:', renderValidation);

            // 验证渲染结果
            if (!renderResult.success || !renderValidation.isValid) {
              console.error('[useEffect] 验证失败，问题:', renderValidation.issues);
              throw new Error(`思维导图渲染失败: ${renderValidation.issues.join(', ')}`);
            }

            // 更新MindMap数据和最终状态
            setMindMapData(renderResult.data);
            
            console.log(`[useEffect] 思维导图渲染成功，节点数: ${renderResult.statistics.totalNodes}`);

            // 如果是done阶段，更新步骤5的最终成功信息
            if (currentStep === 'done') {
              updateStep(4, { 
                status: 'success', 
                message: `✅ 成功渲染 ${renderResult.statistics.totalNodes} 个节点`, 
                progress: 100 
              });
            }

          } catch (error) {
            console.error('[useEffect] 思维导图渲染失败，详细信息:');
            console.error('错误对象:', error);
            console.error('错误消息:', error instanceof Error ? error.message : String(error));
            console.error('错误堆栈:', error instanceof Error ? error.stack : 'No stack');
            
            // 如果是done阶段，显示错误提示但不弹窗（避免干扰用户体验）
            if (currentStep === 'done') {
              updateStep(4, { 
                status: 'error', 
                message: `❌ 渲染失败: ${error instanceof Error ? error.message : '未知错误'}`,
                progress: 0
              });
            }
          }
        }
      };

      // 启动渲染尝试
      tryRender();
    }
  }, [currentStep, markdownContent]); // 依赖项：当这些值变化时触发effect

  const handleFileSelect = async (file: { fileName: string; fileBuffer: string }) => {
    setLoading(true);
    setCurrentStep('processing');
    
    try {
      // ============ 步骤1: 解析PDF文本 ============
      console.log('==================== 开始流程 ====================');
      updateStep(0, { status: 'running', message: '正在解析PDF文件...', progress: 10 });

      const pdfResult = await PDFParser.parseFromBase64(file.fileBuffer);
      const pdfValidation = PDFParser.validateResult(pdfResult);

      if (!pdfResult.success || !pdfValidation.isValid) {
        throw new Error(`PDF解析失败: ${pdfValidation.issues.join(', ')}`);
      }

      updateStep(0, { 
        status: 'success', 
        message: `✅ 成功提取 ${pdfResult.text.length} 字符（共 ${pdfResult.numPages} 页）`, 
        progress: 100 
      });
      console.log(`[步骤1完成] PDF解析完成，文本长度: ${pdfResult.text.length}`);

      // ============ 步骤2: 预处理与文本块分割 ============
      updateStep(1, { status: 'running', message: '正在清理和分割文本...', progress: 10 });

      const preprocessResult = TextPreprocessor.preprocess(pdfResult.text);
      const preprocessValidation = TextPreprocessor.validateResult(preprocessResult);

      if (!preprocessResult.success || !preprocessValidation.isValid) {
        throw new Error(`文本预处理失败: ${preprocessValidation.issues.join(', ')}`);
      }

      updateStep(1, { 
        status: 'success', 
        message: `✅ 成功分割 ${preprocessResult.blocks.length} 个文本块`, 
        progress: 100 
      });
      console.log(`[步骤2完成] 文本预处理完成，块数: ${preprocessResult.blocks.length}`);

      // ============ 步骤3: 构建提示词并调用API ============
      updateStep(2, { status: 'running', message: '正在调用AI生成思维导图...', progress: 10 });

      // 更新API配置
      PromptBuilder.updateConfig(aiConfig);

      // 使用预处理后的文本（限制长度避免超时）
      const textForAI = preprocessResult.cleanedText.substring(0, 5000);
      
      updateStep(2, { status: 'running', message: '正在调用AI API...', progress: 30 });
      const apiResult = await PromptBuilder.callAPI(textForAI);

      // 增加对API响应的健壮性检查，防止因apiResult为undefined导致崩溃
      if (!apiResult) {
        throw new Error('API调用失败：未收到来自API的任何响应。请检查网络连接或API配置。');
      }

      const apiValidation = PromptBuilder.validateResult(apiResult);

      if (!apiValidation.isValid) {
        throw new Error(`API调用失败: ${apiValidation.issues.join(', ')}`);
      }

      updateStep(2, { 
        status: 'success', 
        message: `✅ 成功生成 ${apiResult.response.length} 字符响应`, 
        progress: 100 
      });
      console.log(`[步骤3完成] API调用完成，响应长度: ${apiResult.response.length}`);

      // ============ 步骤4: 解析模型返回的层级文本 ============
      updateStep(3, { status: 'running', message: '正在解析AI响应...', progress: 10 });

      const parseResult = ResponseParser.parse(apiResult.response);
      const parseValidation = ResponseParser.validateResult(parseResult);

      if (!parseResult.success || !parseValidation.isValid) {
        throw new Error(`响应解析失败: ${parseValidation.issues.join(', ')}`);
      }

      // 优化Markdown
      const optimizedMarkdown = ResponseParser.optimizeMarkdown(parseResult.cleanedMarkdown);

      updateStep(3, { 
        status: 'success', 
        message: `✅ 成功解析 ${parseResult.statistics.totalNodes} 个节点`, 
        progress: 100 
      });
      console.log(`[步骤4完成] 响应解析完成，节点数: ${parseResult.statistics.totalNodes}`);

      // ============ 步骤5: 准备渲染思维导图 ============
      updateStep(4, { status: 'success', message: '✅ 数据处理完成，准备渲染', progress: 100 });
      console.log('[步骤5] 流程结束，准备渲染...');

      // 设置Markdown内容并切换到完成状态，这将触发useEffect进行渲染
      setMarkdownContent(optimizedMarkdown);
      setCurrentStep('done');
      
      console.log('==================== 流程完成 ====================');

    } catch (error) {
      console.log('========== 处理失败 ==========');
      console.log('错误信息:', error);
      
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.log('错误类型:', error instanceof Error ? 'Error对象' : typeof error);
      console.log('==============================');
      
      alert(`处理失败:\n${errorMessage}\n\n请检查:\n1. PDF文件是否有效\n2. 浏览器控制台的详细错误信息`);
      
      // 标记当前步骤为失败
      const currentStepIndex = processingSteps.findIndex(s => s.status === 'running');
      if (currentStepIndex >= 0) {
        updateStep(currentStepIndex, { 
          status: 'error', 
          message: `❌ ${errorMessage}`,
          progress: 0
        });
      }
      
      // 重置到上传状态
      setTimeout(() => {
        setCurrentStep('upload');
      }, 2000);
    } finally {
      setLoading(false);
    }
  };


  // 处理手动输入的 Markdown
  const handleManualMarkdownSubmit = () => {
    if (!manualMarkdown.trim()) {
      alert('请输入 Markdown 内容');
      return;
    }

    console.log('使用手动输入的 Markdown 生成思维导图');
    
    // 设置 Markdown 内容，让 useEffect 处理渲染
    setMarkdownContent(manualMarkdown);
    setCurrentStep('done');
  };

  const handleReset = () => {
    setMarkdownContent('');
    setEditableMarkdown('');
    setMindMapData(null);
    setIsEditing(false);
    setManualMarkdown('');
    setSelectedFileName('');
    setHighlightedLine(-1);
    setCurrentStep('upload');
    setProcessingSteps([
      { name: '解析PDF文本', status: 'pending', message: '等待开始...', progress: 0 },
      { name: '预处理文本', status: 'pending', message: '等待开始...', progress: 0 },
      { name: '构建提示词并调用API', status: 'pending', message: '等待开始...', progress: 0 },
      { name: '解析模型响应', status: 'pending', message: '等待开始...', progress: 0 },
      { name: '渲染思维导图', status: 'pending', message: '等待开始...', progress: 0 }
    ]);
    MindMapRenderer.destroy();
  };

  const handleFileInput = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // 验证文件类型
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      alert('请选择PDF文件！');
      return;
    }

    // 验证文件大小（限制50MB）
    const maxSize = 50 * 1024 * 1024;
    if (file.size > maxSize) {
      alert('文件太大！请选择小于50MB的PDF文件。');
      return;
    }

    console.log(`📄 选择文件: ${file.name}, 大小: ${(file.size / 1024).toFixed(2)} KB`);
    setSelectedFileName(file.name);

    const reader = new FileReader();
    
    reader.onerror = () => {
      console.log('文件读取失败');
      alert('文件读取失败，请重试！');
    };
    
    reader.onload = (e) => {
      try {
        const result = e.target?.result as string;
        if (!result) {
          throw new Error('文件内容为空');
        }
        
        const base64 = result.split(',')[1];
        if (!base64) {
          throw new Error('Base64转换失败');
        }
        
        console.log(`✅ 文件读取成功，Base64长度: ${base64.length}`);
        
        handleFileSelect({
          fileName: file.name,
          fileBuffer: base64
        });
      } catch (error) {
        console.log('文件处理错误:', error);
        alert('文件处理失败，请重试！');
      }
    };
    
    reader.readAsDataURL(file);
  };

  const getStepStatusColor = (status: string) => {
    switch (status) {
      case 'success': return '#059669';
      case 'error': return '#dc2626';
      case 'running': return '#2563eb';
      default: return '#9ca3af';
    }
  };

  const getStepStatusIcon = (status: string) => {
    switch (status) {
      case 'success': return '✅';
      case 'error': return '❌';
      case 'running': return '⏳';
      default: return '⭕';
    }
  };

  // 提取节点列表用于显示
  const extractNodeListWithLines = (data: any, markdownContent: string): any[] => {
    if (!data || !markdownContent) return [];
    
    const nodes: any[] = [];
    const lines = markdownContent.split('\n');
    
    const traverse = (node: any, depth: number = 0, parentPath: string = '') => {
      if (node.content) {
        const indent = '  '.repeat(depth);
        const currentPath = `${parentPath}/${node.content}`;
        
        // 查找在 markdown 中的行号
        const lineNumber = findLineNumberInMarkdown(node.content, lines);
        
        nodes.push({
          id: currentPath,
          content: node.content,
          display: `${indent}${node.content}`,
          depth,
          lineNumber,
          node
        });
        if (node.children) {
          node.children.forEach((child: any) => traverse(child, depth + 1, currentPath));
        }
      } else if (node.children) {
        node.children.forEach((child: any) => traverse(child, depth, parentPath));
      }
    };
    traverse(data);
    return nodes;
  };

  // 在 Markdown 中查找行号
  const findLineNumberInMarkdown = (content: string, lines: string[]): number => {
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].includes(content)) {
        return i;
      }
    }
    return -1;
  };

  // 处理节点点击 - 关联右侧编辑器
  const handleNodeClick = (nodeInfo: any) => {
    console.log('点击节点:', nodeInfo.content, '行号:', nodeInfo.lineNumber);
    
    // 定位到右侧 Markdown 的对应行
    if (nodeInfo.lineNumber >= 0) {
      highlightLineInEditor(nodeInfo.lineNumber);
      
      // 滚动 Markdown 面板到该行
      const markdownPanel = document.querySelector('.markdown-editor-content');
      if (markdownPanel) {
        const lineHeight = 20;
        markdownPanel.scrollTop = nodeInfo.lineNumber * lineHeight - 100;
      }
    }
    
    // 同时在思维导图中高亮（如果可能）
    if (svgRef.current) {
      highlightNodeInMindMap(nodeInfo.content);
    }
  };

  // 在 Markdown 编辑器中高亮行
  const highlightLineInEditor = (lineNumber: number) => {
    if (lineNumber < 0) return;
    
    // 设置高亮状态
    setHighlightedLine(lineNumber);
    
    // 如果正在编辑模式，定位到该行
    if (markdownEditorRef.current && isEditing) {
      const textarea = markdownEditorRef.current;
      const lines = textarea.value.split('\n');
      if (lineNumber < lines.length) {
        let position = 0;
        for (let i = 0; i < lineNumber && i < lines.length; i++) {
          position += lines[i].length + 1;
        }
        textarea.setSelectionRange(position, position);
        textarea.focus();
        textarea.scrollTop = lineNumber * 20;
      }
    }
    
    // 3秒后清除高亮
    setTimeout(() => {
      setHighlightedLine(-1);
    }, 3000);
  };

  // 在思维导图中高亮节点
  const highlightNodeInMindMap = (nodeText: string) => {
    if (!svgRef.current) return;
    
    // 查找包含该文本的所有 g 元素
    const allNodes = svgRef.current.querySelectorAll('g');
    let foundNode: Element | null = null;
    
    allNodes.forEach((node) => {
      const textElement = node.querySelector('text');
      if (textElement && textElement.textContent?.includes(nodeText)) {
        foundNode = node;
      }
    });
    
    if (foundNode) {
      // 添加高亮效果
      const gElement = foundNode as HTMLElement;
      
      // 移除之前的高亮
      svgRef.current.querySelectorAll('.node-highlight').forEach(el => {
        el.classList.remove('node-highlight');
      });
      
      // 添加高亮
      gElement.classList.add('node-highlight');
      
      // 尝试将节点滚动到视图中心
      gElement.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'center', 
        inline: 'center' 
      });
      
      // 3秒后移除高亮
      setTimeout(() => {
        gElement.classList.remove('node-highlight');
      }, 2000);
    }
  };

  // 统计节点数
  const countNodes = (data: any): number => {
    if (!data) return 0;
    let count = 1;
    if (data.children) {
      data.children.forEach((child: any) => {
        count += countNodes(child);
      });
    }
    return count;
  };

  // 获取最大深度
  const getMaxDepth = (data: any, depth: number = 0): number => {
    if (!data) return 0;
    if (!data.children || data.children.length === 0) return depth;
    return Math.max(...data.children.map((child: any) => getMaxDepth(child, depth + 1)));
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
            <div className="upload-container">
              <h2 style={{ 
                fontSize: '28px', 
                fontWeight: '600', 
                color: '#1f2937',
                marginBottom: '8px',
                textAlign: 'center'
              }}>
                生成思维导图
              </h2>
              <p style={{ 
                fontSize: '16px', 
                color: '#6b7280',
                textAlign: 'center',
                marginBottom: '40px'
              }}>
                选择PDF文件或手动输入Markdown内容
              </p>

              <AIConfigPanel 
                onConfigChange={(config) => setAiConfig(config)}
                initialConfig={aiConfig}
              />

              <div className="upload-methods">
                {/* 方法1: 上传PDF */}
                <div className="upload-method-card">
                  <h3>方式1: 上传PDF文件</h3>
                  <div style={{ marginTop: '20px', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                    <button
                      onClick={() => document.getElementById('pdf-file-input')?.click()}
                      style={{
                        padding: '10px 20px',
                        backgroundColor: '#f3f4f6',
                        border: '1px solid #d1d5db',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '14px',
                        fontWeight: '500',
                        color: '#374151'
                      }}
                    >
                      选择文件
                    </button>
                    <input
                      id="pdf-file-input"
                      type="file"
                      accept=".pdf"
                      onChange={handleFileInput}
                      disabled={loading}
                      style={{ display: 'none' }}
                    />
                    <div style={{ 
                      flex: 1,
                      padding: '10px',
                      border: '2px dashed #d1d5db',
                      borderRadius: '8px',
                      backgroundColor: '#fafafa',
                      color: selectedFileName ? '#059669' : '#6b7280',
                      fontSize: '14px',
                      cursor: 'pointer',
                      fontWeight: selectedFileName ? '500' : '400'
                    }}
                    onClick={() => document.getElementById('pdf-file-input')?.click()}
                    >
                      {loading ? '正在加载文件...' : selectedFileName || '未选择任何文件'}
                    </div>
                  </div>
                </div>

                {/* 分隔线 */}
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  margin: '30px 0',
                  color: '#9ca3af'
                }}>
                  <div style={{ flex: 1, height: '1px', background: '#e5e7eb' }}></div>
                  <span style={{ margin: '0 20px', fontSize: '14px' }}>或</span>
                  <div style={{ flex: 1, height: '1px', background: '#e5e7eb' }}></div>
                </div>

                {/* 方法2: 手动输入Markdown */}
                <div className="upload-method-card">
                  <h3>方式2: 手动输入Markdown</h3>
                  <p style={{ 
                    margin: '10px 0 20px 0',
                    color: '#6b7280',
                    fontSize: '14px'
                  }}>
                    直接输入Markdown内容生成思维导图
                  </p>
                  
                  <div style={{ marginBottom: '10px', fontSize: '13px', color: '#9ca3af' }}>
                    例如:
                  </div>
                  <div style={{ 
                    backgroundColor: '#f3f4f6',
                    padding: '10px',
                    borderRadius: '6px',
                    marginBottom: '20px',
                    fontSize: '12px',
                    fontFamily: 'Consolas, Monaco, monospace',
                    color: '#374151'
                  }}>
                    <div># 文档标题</div>
                    <div>## 主题1</div>
                    <div>## 主题2</div>
                  </div>

                  <textarea
                    value={manualMarkdown}
                    onChange={(e) => setManualMarkdown(e.target.value)}
                    placeholder="请在此输入 Markdown 内容..."
                    style={{
                      width: '100%',
                      minHeight: '200px',
                      padding: '12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '13px',
                      fontFamily: 'Consolas, Monaco, monospace',
                      resize: 'vertical',
                      lineHeight: '1.6',
                      backgroundColor: '#fafafa'
                    }}
                  />

                  <button
                    onClick={handleManualMarkdownSubmit}
                    disabled={!manualMarkdown.trim() || loading}
                    style={{
                      width: '100%',
                      marginTop: '20px',
                      padding: '12px',
                      backgroundColor: manualMarkdown.trim() ? '#2563eb' : '#9ca3af',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '14px',
                      fontWeight: '600',
                      cursor: manualMarkdown.trim() ? 'pointer' : 'not-allowed',
                      transition: 'background 0.2s'
                    }}
                    onMouseEnter={(e) => {
                      if (manualMarkdown.trim()) {
                        e.currentTarget.style.backgroundColor = '#1d4ed8';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (manualMarkdown.trim()) {
                        e.currentTarget.style.backgroundColor = '#2563eb';
                      }
                    }}
                  >
                    生成思维导图
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {currentStep === 'processing' && (
          <div className="processing-section">
            <div className="processing-card" style={{ maxWidth: '800px', margin: '0 auto' }}>
              <h2>正在处理您的文档...</h2>
              <p className="processing-hint">按照流程逐步处理</p>
              
              {/* 处理步骤列表 */}
              <div style={{ marginTop: '30px', display: 'grid', gap: '15px' }}>
                {processingSteps.map((step, index) => (
                  <div 
                    key={index}
                    style={{
                      padding: '15px',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      backgroundColor: step.status === 'running' ? '#eff6ff' : 'white'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '24px' }}>{getStepStatusIcon(step.status)}</span>
                      <div style={{ flex: 1 }}>
                        <h3 style={{ margin: '0 0 5px 0', color: getStepStatusColor(step.status) }}>
                          步骤 {index + 1}: {step.name}
                        </h3>
                        <p style={{ margin: 0, color: '#6b7280' }}>{step.message}</p>
                      </div>
                    </div>
                    {step.status === 'running' && (
                      <div style={{ marginTop: '10px', height: '4px', backgroundColor: '#e5e7eb', borderRadius: '2px', overflow: 'hidden' }}>
                        <div 
                          style={{
                            height: '100%',
                            width: `${step.progress}%`,
                            backgroundColor: '#2563eb',
                            transition: 'width 0.3s ease'
                          }}
                        ></div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 完成阶段的完整布局：三栏布局 */}
        {currentStep === 'done' && (
          <div className="result-section">
            <div className="three-column-layout">
              {/* 左侧滚动侧边栏 */}
              <div className="left-sidebar">
                <ExportPanel
                  svgElement={svgRef.current}
                  containerElement={containerRef.current}
                  markdownContent={markdownContent}
                  mindMapData={mindMapData}
                  disabled={!mindMapData}
                />

                {/* 节点列表 */}
                <div className="sidebar-panel node-list-panel">
                  <h3>节点列表</h3>
                  <div className="node-list-content">
                    {mindMapData ? (
                      <div style={{ fontSize: '12px', lineHeight: '1.6' }}>
                        {extractNodeListWithLines(mindMapData, markdownContent).map((nodeInfo, index) => (
                          <div 
                            key={nodeInfo.id || index} 
                            className="node-list-item"
                            onClick={() => handleNodeClick(nodeInfo)}
                            style={{ 
                              marginBottom: '4px', 
                              padding: '6px 8px',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              transition: 'background 0.2s'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.background = '#f3f4f6';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = 'transparent';
                            }}
                          >
                            {nodeInfo.display}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p>暂无节点</p>
                    )}
                  </div>
                </div>
              </div>

              {/* 中间：思维导图显示区域 */}
              <div className="main-content">
                <div className="mindmap-viewport" ref={containerRef}>
                  <svg ref={svgRef} style={{ width: '100%', height: '100%' }}></svg>
                </div>
              </div>

              {/* 右侧：Markdown编辑器和预览 */}
              <div className="right-sidebar">
                <div className="sidebar-panel">
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center', 
                    marginBottom: '15px',
                    gap: '10px'
                  }}>
                    <div>
                      <h3>Markdown编辑器</h3>
                      {isEditing && (
                        <p style={{ margin: '5px 0 0 0', fontSize: '12px', color: '#6b7280' }}>
                          💡 快捷键：Ctrl+S 保存，ESC 取消
                        </p>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      {isEditing ? (
                        <>
                          <button 
                            onClick={applyMarkdownChanges}
                            style={{ 
                              padding: '6px 12px', 
                              backgroundColor: '#2563eb', 
                              color: 'white',
                              border: 'none', 
                              borderRadius: '6px',
                              cursor: 'pointer',
                              fontSize: '12px',
                              fontWeight: '500'
                            }}
                          >
                            应用
                          </button>
                          <button 
                            onClick={() => {
                              setIsEditing(false);
                              setEditableMarkdown(markdownContent);
                            }}
                            style={{ 
                              padding: '6px 12px', 
                              backgroundColor: '#f3f4f6', 
                              border: 'none', 
                              borderRadius: '6px',
                              cursor: 'pointer',
                              fontSize: '12px'
                            }}
                          >
                            取消
                          </button>
                        </>
                      ) : (
                        <>
                          <button 
                            onClick={() => {
                              setIsEditing(true);
                            }}
                            style={{ 
                              padding: '6px 12px', 
                              backgroundColor: '#f3f4f6', 
                              border: 'none', 
                              borderRadius: '6px',
                              cursor: 'pointer',
                              fontSize: '12px'
                            }}
                          >
                            编辑
                          </button>
                          <button 
                            onClick={() => navigator.clipboard.writeText(markdownContent)}
                            style={{ 
                              padding: '6px 12px', 
                              backgroundColor: '#f3f4f6', 
                              border: 'none', 
                              borderRadius: '6px',
                              cursor: 'pointer',
                              fontSize: '12px'
                            }}
                          >
                            复制
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="markdown-editor-content">
                    {isEditing ? (
                      <textarea
                        ref={markdownEditorRef}
                        value={editableMarkdown}
                        onChange={(e) => handleMarkdownChange(e.target.value)}
                        onKeyDown={handleKeyDown}
                        style={{ 
                          width: '100%',
                          minHeight: '400px',
                          padding: '10px', 
                          fontSize: '12px',
                          fontFamily: "'Consolas', 'Monaco', 'Courier New', monospace",
                          border: 'none',
                          outline: 'none',
                          resize: 'vertical',
                          whiteSpace: 'pre',
                          overflowWrap: 'normal',
                          overflowX: 'auto',
                          backgroundColor: '#f9fafb',
                          color: '#374151'
                        }}
                        spellCheck={false}
                        autoFocus
                        placeholder="编辑 Markdown 内容... 按 Ctrl+S 保存，按 ESC 取消"
                      />
                    ) : (
                      <pre style={{ 
                        margin: 0, 
                        padding: '10px', 
                        fontSize: '12px',
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-word'
                      }}>
                        {markdownContent.split('\n').map((line, index) => (
                          <div 
                            key={index}
                            style={{
                              backgroundColor: highlightedLine === index ? '#fef3c7' : 'transparent',
                              transition: 'background 0.3s'
                            }}
                          >
                            {line || ' '}
                          </div>
                        ))}
                      </pre>
                    )}
                  </div>
                </div>

                {/* 统计信息 */}
                <div className="sidebar-panel">
                  <h3>统计信息</h3>
                  {mindMapData && (
                    <div style={{ display: 'grid', gap: '10px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>总节点数:</span>
                        <strong>{countNodes(mindMapData)}</strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>最大深度:</span>
                        <strong>{getMaxDepth(mindMapData)}</strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>Markdown长度:</span>
                        <strong>{markdownContent.length} 字符</strong>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 处理阶段：仅显示思维导图容器 */}
        {currentStep === 'processing' && (
          <div className="processing-section">
            <div className="processing-card" style={{ maxWidth: '800px', margin: '0 auto' }}>
              <h2>正在处理您的文档...</h2>
              <p className="processing-hint">按照流程逐步处理</p>
              
              {/* 处理步骤列表 */}
              <div style={{ marginTop: '30px', display: 'grid', gap: '15px' }}>
                {processingSteps.map((step, index) => (
                  <div 
                    key={index}
                    style={{
                      padding: '15px',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      backgroundColor: step.status === 'running' ? '#eff6ff' : 'white'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '24px' }}>{getStepStatusIcon(step.status)}</span>
                      <div style={{ flex: 1 }}>
                        <h3 style={{ margin: '0 0 5px 0', color: getStepStatusColor(step.status) }}>
                          步骤 {index + 1}: {step.name}
                        </h3>
                        <p style={{ margin: 0, color: '#6b7280' }}>{step.message}</p>
                      </div>
                    </div>
                    {step.status === 'running' && (
                      <div style={{ marginTop: '10px', height: '4px', backgroundColor: '#e5e7eb', borderRadius: '2px', overflow: 'hidden' }}>
                        <div 
                          style={{
                            height: '100%',
                            width: `${step.progress}%`,
                            backgroundColor: '#2563eb',
                            transition: 'width 0.3s ease'
                          }}
                        ></div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* 底部信息栏 */}
      <footer className="app-footer">
        <p>PDF思维导图生成器 v2.0.0 | 模块化架构 | 每个模块包含可视化测试</p>
      </footer>
    </div>
  );
}

export default App;

