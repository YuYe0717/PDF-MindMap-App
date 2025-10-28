import React, { useState, useEffect } from 'react';
import { AIConfig } from '../modules/3-PromptBuilder';
import './AIConfigPanel.css';

interface AIConfigPanelProps {
  onConfigChange: (config: AIConfig) => void;
  initialConfig?: AIConfig;
}

// 本地存储键名
const STORAGE_KEY = 'pdf_mindmap_ai_config';

// 从本地存储加载配置
const loadConfigFromStorage = (): AIConfig => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const config = JSON.parse(stored);
      console.log('[API配置] 从本地存储加载配置:', config.apiType);
      return config;
    }
  } catch (error) {
    console.error('[API配置] 加载配置失败:', error);
  }
  return {
    apiType: 'local',
    temperature: 0.7,
    maxTokens: 3000
  };
};

// 保存配置到本地存储
const saveConfigToStorage = (config: AIConfig) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    console.log('[API配置] 保存配置到本地存储');
  } catch (error) {
    console.error('[API配置] 保存配置失败:', error);
  }
};

export const AIConfigPanel: React.FC<AIConfigPanelProps> = ({ 
  onConfigChange, 
  initialConfig 
}) => {
  // 初始化配置：优先使用 initialConfig，否则从本地存储加载
  const [config, setConfig] = useState<AIConfig>(
    initialConfig || loadConfigFromStorage()
  );

  const [isExpanded, setIsExpanded] = useState(false);

  // 初始化时通知父组件
  useEffect(() => {
    onConfigChange(config);
  }, []);

  // 配置变化时自动保存到本地存储
  useEffect(() => {
    saveConfigToStorage(config);
    onConfigChange(config);
  }, [config, onConfigChange]);

  // 清除保存的配置
  const handleClearSaved = () => {
    if (confirm('确定要清除保存的API配置吗？')) {
      localStorage.removeItem(STORAGE_KEY);
      const defaultConfig: AIConfig = {
        apiType: 'local',
        temperature: 0.7,
        maxTokens: 3000
      };
      setConfig(defaultConfig);
      saveConfigToStorage(defaultConfig);
      onConfigChange(defaultConfig);
    }
  };

  const handleConfigChange = (key: keyof AIConfig, value: any) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  const handleApiTypeChange = (apiType: AIConfig['apiType']) => {
    const newConfig = { ...config, apiType };
    
    // 根据API类型设置默认值
    switch (apiType) {
      case 'openai':
        newConfig.apiUrl = 'https://api.openai.com/v1/chat/completions';
        newConfig.model = 'gpt-3.5-turbo';
        break;
      case 'deepseek':
        newConfig.apiUrl = 'https://api.deepseek.com/v1/chat/completions';
        newConfig.model = 'deepseek-chat';
        break;
              case 'qwen':
                newConfig.apiUrl = 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions';
                newConfig.model = 'qwen-turbo';
                break;
      case 'custom':
        newConfig.apiUrl = '';
        newConfig.model = 'gpt-3.5-turbo';
        break;
      case 'local':
        // 当切换到本地模式时，我们不清空API密钥，以便用户切换回来时可以保留它。
        // newConfig.apiKey = undefined; 
        newConfig.apiUrl = undefined;
        break;
    }
    
    setConfig(newConfig);
  };

  const isAPIRequired = config.apiType !== 'local';

  return (
    <div className="ai-config-panel">
      <div 
        className="ai-config-header"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div>
          <h3>🤖 AI配置</h3>
          {config.apiKey && (
            <span style={{ fontSize: '12px', color: '#059669', marginLeft: '10px' }}>
              ✓ 配置已保存
            </span>
          )}
        </div>
        <span className={`expand-icon ${isExpanded ? 'expanded' : ''}`}>▼</span>
      </div>

      {isExpanded && (
        <div className="ai-config-content">
          <div className="config-section">
            <label>API类型：</label>
            <select 
              value={config.apiType} 
              onChange={(e) => handleApiTypeChange(e.target.value as AIConfig['apiType'])}
            >
              <option value="local">本地规则提取（无需API）</option>
              <option value="openai">OpenAI GPT</option>
              <option value="deepseek">DeepSeek</option>
              <option value="qwen">通义千问（阿里云）</option>
              <option value="custom">自定义API</option>
            </select>
          </div>

          {isAPIRequired && (
            <>
              <div className="config-section">
                <label>API URL：</label>
                <input
                  type="url"
                  value={config.apiUrl || ''}
                  onChange={(e) => handleConfigChange('apiUrl', e.target.value)}
                  placeholder="请输入API端点URL"
                />
              </div>

              <div className="config-section">
                <label>API密钥：</label>
                <input
                  type="password"
                  value={config.apiKey || ''}
                  onChange={(e) => handleConfigChange('apiKey', e.target.value)}
                  placeholder="请输入API密钥"
                />
              </div>

              <div className="config-section">
                <label>模型：</label>
                <input
                  type="text"
                  value={config.model || ''}
                  onChange={(e) => handleConfigChange('model', e.target.value)}
                  placeholder="请输入模型名称"
                />
              </div>

              <div className="config-row">
                <div className="config-section">
                  <label>温度：</label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={config.temperature || 0.7}
                    onChange={(e) => handleConfigChange('temperature', parseFloat(e.target.value))}
                  />
                  <span>{config.temperature || 0.7}</span>
                </div>

                <div className="config-section">
                  <label>最大令牌：</label>
                  <input
                    type="number"
                    min="100"
                    max="8000"
                    value={config.maxTokens || 3000}
                    onChange={(e) => handleConfigChange('maxTokens', parseInt(e.target.value))}
                  />
                </div>
              </div>
            </>
          )}

          <div className="config-info">
            <h4>💡 使用说明：</h4>
            <ul>
              <li><strong>本地规则提取</strong>：无需API，基于文本规则生成思维导图</li>
              <li><strong>OpenAI GPT</strong>：使用OpenAI的GPT模型，需要API密钥</li>
              <li><strong>DeepSeek</strong>：使用DeepSeek模型，性价比高</li>
              <li><strong>通义千问</strong>：使用阿里云通义千问模型，中文效果好</li>
              <li><strong>自定义API</strong>：支持其他兼容OpenAI格式的API</li>
            </ul>
            <p style={{ 
              marginTop: '15px', 
              padding: '10px', 
              backgroundColor: '#f0fdf4', 
              border: '1px solid #86efac',
              borderRadius: '6px',
              fontSize: '13px',
              color: '#166534'
            }}>
              🔒 提示：您的API配置已自动保存到本地，下次使用时无需重新输入
            </p>
          </div>

          <div className="api-presets">
            <h4>🔧 预设配置：</h4>
            <div className="preset-buttons">
              <button 
                onClick={() => handleApiTypeChange('local')}
                className={config.apiType === 'local' ? 'active' : ''}
              >
                本地模式
              </button>
              <button 
                onClick={() => handleApiTypeChange('openai')}
                className={config.apiType === 'openai' ? 'active' : ''}
              >
                OpenAI
              </button>
              <button 
                onClick={() => handleApiTypeChange('deepseek')}
                className={config.apiType === 'deepseek' ? 'active' : ''}
              >
                DeepSeek
              </button>
              <button 
                onClick={() => handleApiTypeChange('qwen')}
                className={config.apiType === 'qwen' ? 'active' : ''}
              >
                通义千问
              </button>
            </div>
            <button
              onClick={handleClearSaved}
              style={{
                marginTop: '15px',
                padding: '8px 16px',
                backgroundColor: '#fee2e2',
                color: '#991b1b',
                border: '1px solid #fecaca',
                borderRadius: '6px',
                fontSize: '13px',
                cursor: 'pointer'
              }}
            >
              🗑️ 清除保存的配置
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AIConfigPanel;
