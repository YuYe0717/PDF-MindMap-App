@echo off
echo ========================================
echo PDF转思维导图 - 安全启动
echo ========================================
echo.

echo 🔐 安全提醒：
echo   - 请勿在聊天记录中暴露API密钥
echo   - 建议立即更换已泄露的密钥
echo   - 在应用中安全配置API接口
echo.

echo 🚀 正在启动应用...
echo.

echo 📝 配置步骤：
echo   1. 启动应用后，点击"AI配置"面板
echo   2. 选择API类型（推荐OpenAI或DeepSeek）
echo   3. 在"API密钥"字段中输入您的密钥
echo   4. 配置其他参数（温度、最大令牌等）
echo   5. 保存配置并测试
echo.

echo 启动Vite服务器...
start /B cmd /c "cd /d E:\PDF-MindMap-App && npm run dev:renderer"

echo 等待服务器启动...
timeout /t 8 /nobreak > nul

echo 启动Electron应用...
cd /d E:\PDF-MindMap-App
npm run dev:main

echo.
echo ✅ 应用已启动！
echo 🔐 请安全地在AI配置面板中输入API密钥
echo.

pause
