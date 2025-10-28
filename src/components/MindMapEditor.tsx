/**
 * 思维导图编辑器组件
 * 提供在线编辑功能：文字大小调整、分支管理、文字编辑等
 */

import React, { useState, useRef, useEffect } from 'react';
import '../styles/MindMapEditor.css';

interface MindMapEditorProps {
  markdownContent: string;
  svgRef: React.RefObject<SVGSVGElement>;
  onContentChange?: (content: string) => void;
}

interface NodeConfig {
  fontSize: number;
  color: string;
  expanded: boolean;
}

const MindMapEditor: React.FC<MindMapEditorProps> = ({
  markdownContent,
  svgRef,
  onContentChange
}) => {
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [nodeConfigs, setNodeConfigs] = useState<Map<string, NodeConfig>>(new Map());
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(markdownContent);
  const [fontSize, setFontSize] = useState(16);
  const [showAddBranch, setShowAddBranch] = useState(false);
  const [newBranchText, setNewBranchText] = useState('');
  const [newBranchLevel, setNewBranchLevel] = useState(1);

  // 监听SVG节点点击事件，支持在思维导图上直接选中和编辑
  useEffect(() => {
    if (!svgRef.current) return;

    const handleNodeClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (target.classList.contains('mm-node')) {
        const nodeId = target.getAttribute('data-node-id');
        if (nodeId) {
          setSelectedNode(nodeId);
        }
      }
    };

    svgRef.current.addEventListener('click', handleNodeClick);
    return () => {
      svgRef.current?.removeEventListener('click', handleNodeClick);
    };
  }, [svgRef]);

  // 解析Markdown获取节点列表
  const parseMarkdownToNodes = (markdown: string) => {
    const lines = markdown.split('\n').filter(line => line.trim());
    const nodes: Array<{ level: number; text: string; id: string }> = [];
    let nodeIndex = 0;

    lines.forEach(line => {
      const trimmed = line.trim();
      if (trimmed.startsWith('#')) {
        const level = trimmed.match(/^#+/)![0].length;
        const text = trimmed.replace(/^#+\s*/, '');
        nodes.push({ level, text, id: `node-${nodeIndex++}` });
      } else if (trimmed.startsWith('- ')) {
        const text = trimmed.replace(/^-\s*/, '');
        nodes.push({ level: 1, text, id: `node-${nodeIndex++}` });
      }
    });

    return nodes;
  };

  const nodes = parseMarkdownToNodes(markdownContent);

  // 文字大小调整 - 应用到所有节点
  const handleFontSizeChange = (delta: number) => {
    const newSize = Math.max(12, Math.min(32, fontSize + delta));
    setFontSize(newSize);
    
    // 应用到SVG中的所有文本元素
    if (svgRef.current) {
      const textElements = svgRef.current.querySelectorAll('text');
      textElements.forEach(el => {
        const currentSize = parseInt(el.getAttribute('font-size') || '16') || 16;
        const newFontSize = Math.max(12, Math.min(32, currentSize + delta));
        el.setAttribute('font-size', `${newFontSize}`);
      });
    }
    
    // 反馈提示
    const message = delta > 0 ? `字体已增大至 ${newSize}px` : `字体已减小至 ${newSize}px`;
    console.log(message);
  };

  // 节点文字编辑
  const handleEditNode = (nodeId: string, currentText: string) => {
    setSelectedNode(nodeId);
    setEditedContent(currentText);
    setIsEditing(true);
  };

  // 保存编辑
  const handleSaveEdit = () => {
    if (selectedNode && isEditing) {
      // 更新Markdown内容
      const updatedContent = markdownContent.replace(
        new RegExp(selectedNode.replace('node-', ''), 'g'),
        editedContent
      );
      
      if (onContentChange) {
        onContentChange(updatedContent);
      }
      
      setIsEditing(false);
      setSelectedNode(null);
    }
  };


  // 删除节点
  const handleDeleteNode = (nodeId: string) => {
    if (confirm('确定要删除这个节点吗？')) {
      // 找到对应的行并删除
      const lines = markdownContent.split('\n');
      const nodeIndex = parseInt(nodeId.replace('node-', ''));
      const targetLine = lines.findIndex((line, idx) => {
        const isHeading = line.trim().startsWith('#');
        const isListItem = line.trim().startsWith('-');
        return isHeading || isListItem;
      }) + nodeIndex;
      
      if (targetLine < lines.length) {
        lines.splice(targetLine, 1);
        const updatedContent = lines.join('\n');
        
        if (onContentChange) {
          onContentChange(updatedContent);
        }
      }
    }
  };

  // 字体颜色调整 - 应用到所有文本
  const handleColorChange = (color: string) => {
    if (svgRef.current) {
      const textElements = svgRef.current.querySelectorAll('text');
      let count = 0;
      textElements.forEach(el => {
        el.setAttribute('fill', color);
        count++;
      });
      
      // 显示反馈提示
      const colorNames: { [key: string]: string } = {
        '#3b82f6': '蓝色',
        '#10b981': '绿色',
        '#f59e0b': '橙色',
        '#ef4444': '红色',
        '#8b5cf6': '紫色',
        '#ec4899': '粉色'
      };
      const colorName = colorNames[color] || color;
      console.log(`已应用${colorName}到 ${count} 个节点`);
    }
  };

  // 节点展开/折叠
  const handleToggleExpanded = (nodeId: string) => {
    const config = nodeConfigs.get(nodeId) || { fontSize: 14, color: '#333', expanded: true };
    const updatedConfigs = new Map(nodeConfigs);
    updatedConfigs.set(nodeId, { ...config, expanded: !config.expanded });
    setNodeConfigs(updatedConfigs);
  };

  // 添加分支 - 直接添加到Markdown内容
  const handleAddBranch = () => {
    if (newBranchText.trim()) {
      // 根据层级添加不同的前缀
      let newLine = '';
      if (newBranchLevel === 1) {
        newLine = `- ${newBranchText}`;
      } else if (newBranchLevel === 2) {
        newLine = `  - ${newBranchText}`;
      } else if (newBranchLevel === 3) {
        newLine = `    - ${newBranchText}`;
      } else if (newBranchLevel === 4) {
        newLine = `      - ${newBranchText}`;
      }
      
      const updatedContent = markdownContent + '\n' + newLine;
      
      if (onContentChange) {
        onContentChange(updatedContent);
      }
      
      // 显示成功提示
      alert('分支已添加到Markdown内容中，请点击"重新生成"按钮更新思维导图');
      
      setNewBranchText('');
      setNewBranchLevel(1);
      setShowAddBranch(false);
    }
  };

  return (
    <div style={{ background: 'white', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* 编辑工具栏 */}
      <div style={{ padding: '12px', borderBottom: '1px solid #e5e7eb', overflowY: 'auto' }}>
        <h3 style={{ margin: '0 0 12px 0', fontSize: '14px', fontWeight: '600' }}>编辑工具</h3>
        
        {/* 文字大小控制 */}
        <div style={{ marginBottom: '12px' }}>
          <label style={{ fontSize: '12px', color: '#6b7280', display: 'block', marginBottom: '8px' }}>字体大小:</label>
          <div className="font-size-controls">
            <button 
              className="btn-small" 
              onClick={() => handleFontSizeChange(-2)}
              title="减小字体"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <circle cx="11" cy="11" r="8"></circle>
                <path d="M21 21l-4.35-4.35M8 11h6"></path>
              </svg>
            </button>
            <span className="font-size-display">{fontSize}px</span>
            <button 
              className="btn-small" 
              onClick={() => handleFontSizeChange(2)}
              title="增大字体"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <circle cx="11" cy="11" r="8"></circle>
                <path d="M21 21l-4.35-4.35M11 8v6M8 11h6"></path>
              </svg>
            </button>
          </div>
        </div>

        {/* 颜色选择 */}
        <div style={{ marginBottom: '12px' }}>
          <label style={{ fontSize: '12px', color: '#6b7280', display: 'block', marginBottom: '8px' }}>节点颜色:</label>
          <div className="color-picker">
            {['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'].map(color => (
              <button
                key={color}
                className="color-btn"
                style={{ backgroundColor: color }}
                onClick={() => handleColorChange(color)}
                title={color}
              />
            ))}
          </div>
        </div>

        {/* 添加分支 */}
        <button 
          className="btn-primary" 
          onClick={() => setShowAddBranch(true)}
          style={{ width: '100%', marginTop: '8px' }}
        >
          + 添加分支
        </button>
      </div>


      {/* 编辑对话框 */}
      {isEditing && (
        <div className="edit-dialog">
          <div className="dialog-content">
            <h3>编辑节点</h3>
            <textarea
              value={editedContent}
              onChange={(e) => setEditedContent(e.target.value)}
              rows={4}
              style={{ width: '100%', padding: '8px' }}
            />
            <div className="dialog-actions">
              <button className="btn-primary" onClick={handleSaveEdit}>
                保存
              </button>
              <button className="btn-secondary" onClick={() => setIsEditing(false)}>
                取消
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 添加分支对话框 */}
      {showAddBranch && (
        <div className="edit-dialog">
          <div className="dialog-content">
            <h3>添加新分支</h3>
            <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: '500' }}>分支内容:</label>
            <input
              type="text"
              value={newBranchText}
              onChange={(e) => setNewBranchText(e.target.value)}
              placeholder="输入分支文本"
              style={{ width: '100%', padding: '8px', marginBottom: '12px', border: '1px solid #d1d5db', borderRadius: '6px' }}
            />
            <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: '500' }}>层级:</label>
            <select
              value={newBranchLevel}
              onChange={(e) => setNewBranchLevel(parseInt(e.target.value))}
              style={{ width: '100%', padding: '8px', marginBottom: '12px', border: '1px solid #d1d5db', borderRadius: '6px' }}
            >
              <option value={1}>一级分支 (- )</option>
              <option value={2}>二级分支 (  - )</option>
              <option value={3}>三级分支 (    - )</option>
              <option value={4}>四级分支 (      - )</option>
            </select>
            <div className="dialog-actions">
              <button className="btn-primary" onClick={handleAddBranch}>
                添加
              </button>
              <button className="btn-secondary" onClick={() => setShowAddBranch(false)}>
                取消
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MindMapEditor;

