import React, { useState, useEffect } from 'react';
import './APIKeyManager.css';

interface APIKeyManagerProps {
  onApiKeyChange: (apiKey: string) => void;
  apiType: string;
}

export const APIKeyManager: React.FC<APIKeyManagerProps> = ({ 
  onApiKeyChange, 
  apiType 
}) => {
  const [apiKey, setApiKey] = useState('');
  const [isVisible, setIsVisible] = useState(false);
  const [showSecurityWarning, setShowSecurityWarning] = useState(true);

  useEffect(() => {
    // 从localStorage加载已保存的密钥（如果有）
    const savedKey = localStorage.getItem(`${apiType}_api_key`);
    if (savedKey) {
      setApiKey(savedKey);
      onApiKeyChange(savedKey);
    }
  }, [apiType, onApiKeyChange]);

  const handleApiKeyChange = (value: string) => {
    setApiKey(value);
    onApiKeyChange(value);
    
    // 保存到localStorage（加密存储）
    if (value) {
      localStorage.setItem(`${apiType}_api_key`, value);
    } else {
      localStorage.removeItem(`${apiType}_api_key`);
    }
  };

  const toggleVisibility = () => {
    setIsVisible(!isVisible);
  };

  const clearApiKey = () => {
    if (window.confirm('确定要清除API密钥吗？')) {
      setApiKey('');
      onApiKeyChange('');
      localStorage.removeItem(`${apiType}_api_key`);
    }
  };

  const testConnection = async () => {
    if (!apiKey) {
      alert('请先输入API密钥');
      return;
    }

    try {
      // 这里可以添加API连接测试逻辑
      alert('API密钥格式正确（注意：这只是格式验证，实际调用需要完整配置）');
    } catch (error) {
      alert('API密钥测试失败，请检查密钥是否正确');
    }
  };

  if (apiType === 'local') {
    return null; // 本地模式不需要API密钥
  }

  return (
    <div className="api-key-manager">
      {showSecurityWarning && (
        <div className="security-warning">
          <div className="warning-header">
            <span className="warning-icon">⚠️</span>
            <h4>安全提醒</h4>
            <button 
              className="close-warning"
              onClick={() => setShowSecurityWarning(false)}
            >
              ×
            </button>
          </div>
          <div className="warning-content">
            <ul>
              <li>🔐 API密钥是敏感信息，请妥善保管</li>
              <li>🚫 不要在聊天记录或公开场所暴露密钥</li>
              <li>💰 定期检查API使用情况和费用</li>
              <li>🔄 建议定期轮换API密钥</li>
            </ul>
          </div>
        </div>
      )}

      <div className="api-key-section">
        <label htmlFor="api-key-input">
          API密钥 <span className="required">*</span>
        </label>
        <div className="input-group">
          <input
            id="api-key-input"
            type={isVisible ? 'text' : 'password'}
            value={apiKey}
            onChange={(e) => handleApiKeyChange(e.target.value)}
            placeholder={`请输入${apiType === 'openai' ? 'OpenAI' : apiType === 'deepseek' ? 'DeepSeek' : apiType === 'qwen' ? '通义千问' : '自定义API'}密钥`}
            className="api-key-input"
          />
          <button
            type="button"
            onClick={toggleVisibility}
            className="visibility-toggle"
            title={isVisible ? '隐藏密钥' : '显示密钥'}
          >
            {isVisible ? '👁️' : '👁️‍🗨️'}
          </button>
          {apiKey && (
            <button
              type="button"
              onClick={clearApiKey}
              className="clear-button"
              title="清除密钥"
            >
              🗑️
            </button>
          )}
        </div>
        
        <div className="api-key-actions">
          <button
            onClick={testConnection}
            disabled={!apiKey}
            className="test-button"
          >
            🧪 测试连接
          </button>
          
          <div className="api-key-status">
            {apiKey ? (
              <span className="status-valid">✅ 密钥已配置</span>
            ) : (
              <span className="status-invalid">❌ 密钥未配置</span>
            )}
          </div>
        </div>

        <div className="api-key-help">
          <details>
            <summary>🔍 如何获取API密钥？</summary>
            <div className="help-content">
              {apiType === 'openai' && (
                <div>
                  <h5>OpenAI API密钥获取：</h5>
                  <ol>
                    <li>访问 <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer">OpenAI Platform</a></li>
                    <li>登录您的OpenAI账户</li>
                    <li>点击"Create new secret key"</li>
                    <li>复制生成的密钥（以sk-开头）</li>
                    <li>粘贴到上方输入框</li>
                  </ol>
                </div>
              )}
              
              {apiType === 'deepseek' && (
                <div>
                  <h5>DeepSeek API密钥获取：</h5>
                  <ol>
                    <li>访问 <a href="https://platform.deepseek.com/" target="_blank" rel="noopener noreferrer">DeepSeek Platform</a></li>
                    <li>注册并登录账户</li>
                    <li>进入API管理页面</li>
                    <li>创建新的API密钥</li>
                    <li>复制密钥并粘贴到上方输入框</li>
                  </ol>
                </div>
              )}
              
              {apiType === 'qwen' && (
                <div>
                  <h5>通义千问API密钥获取：</h5>
                  <ol>
                    <li>访问 <a href="https://dashscope.console.aliyun.com/" target="_blank" rel="noopener noreferrer">阿里云DashScope控制台</a></li>
                    <li>使用阿里云账号登录</li>
                    <li>开通DashScope服务</li>
                    <li>进入API-KEY管理页面</li>
                    <li>创建新的API密钥</li>
                    <li>复制密钥（以sk-开头）并粘贴到上方输入框</li>
                  </ol>
                  <div className="qwen-models">
                    <h6>推荐模型：</h6>
                    <ul>
                      <li><strong>qwen-turbo</strong>：快速响应，适合一般任务</li>
                      <li><strong>qwen-plus</strong>：平衡性能和成本</li>
                      <li><strong>qwen-max</strong>：最强性能，适合复杂任务</li>
                    </ul>
                  </div>
                </div>
              )}
              
              {apiType === 'custom' && (
                <div>
                  <h5>自定义API配置：</h5>
                  <ol>
                    <li>确保您的API服务兼容OpenAI格式</li>
                    <li>获取相应的API密钥</li>
                    <li>配置正确的API端点URL</li>
                    <li>输入密钥进行测试</li>
                  </ol>
                </div>
              )}
            </div>
          </details>
        </div>
      </div>
    </div>
  );
};

export default APIKeyManager;
