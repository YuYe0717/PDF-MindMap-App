import React, { useState, useEffect } from 'react';
import { AIConfig } from '../utils/aiProcessor';
import APIKeyManager from './APIKeyManager';
import './AIConfigPanel.css';

interface AIConfigPanelProps {
  onConfigChange: (config: AIConfig) => void;
  initialConfig?: AIConfig;
}

export const AIConfigPanel: React.FC<AIConfigPanelProps> = ({ 
  onConfigChange, 
  initialConfig 
}) => {
  const [config, setConfig] = useState<AIConfig>(
    initialConfig || {
      apiType: 'local',
      temperature: 0.7,
      maxTokens: 3000
    }
  );

  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    onConfigChange(config);
  }, [config, onConfigChange]);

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
        newConfig.apiUrl = undefined;
        newConfig.apiKey = undefined;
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
        <h3>🤖 AI配置</h3>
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

              <APIKeyManager
                apiType={config.apiType}
                onApiKeyChange={(apiKey) => handleConfigChange('apiKey', apiKey)}
              />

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
          </div>
        </div>
      )}
    </div>
  );
};

export default AIConfigPanel;
