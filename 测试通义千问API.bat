@echo off
echo ========================================
echo PDF转思维导图 - 通义千问API测试
echo ========================================
echo.

echo 🚀 通义千问API集成完成！
echo.

echo 📋 通义千问配置信息：
echo ✅ API URL: https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation
echo ✅ 支持模型: qwen-turbo, qwen-plus, qwen-max
echo ✅ 中文优化: 特别适合中文文档处理
echo ✅ 安全配置: 支持密钥管理和连接测试
echo.

echo 🔧 配置步骤：
echo   1. 启动应用后，在AI配置面板选择"通义千问（阿里云）"
echo   2. API URL已自动配置为官方地址
echo   3. 在API密钥字段输入您的DashScope API密钥
echo   4. 选择推荐模型（qwen-turbo适合快速响应）
echo   5. 配置温度参数（推荐0.7）
echo   6. 点击"测试连接"验证配置
echo.

echo 📖 获取API密钥：
echo   1. 访问 https://dashscope.console.aliyun.com/
echo   2. 使用阿里云账号登录
echo   3. 开通DashScope服务
echo   4. 创建API密钥（以sk-开头）
echo   5. 复制密钥到应用中配置
echo.

echo 🎯 推荐设置：
echo   - 模型: qwen-turbo（快速）或 qwen-plus（平衡）
echo   - 温度: 0.7
echo   - 最大令牌: 3000
echo   - 特别适合: 中文文档、技术文档、研究报告
echo.

echo 正在启动应用...
start /B cmd /c "cd /d E:\PDF-MindMap-App && npm run dev:renderer"

echo 等待服务器启动...
timeout /t 8 /nobreak > nul

echo 启动Electron应用...
cd /d E:\PDF-MindMap-App
npm run dev:main

echo.
echo ✅ 应用已启动！
echo 🔐 请在AI配置面板中安全配置通义千问API密钥
echo 📝 上传中文PDF文档测试思维导图生成效果
echo.

pause
