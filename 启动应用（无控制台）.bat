@echo off
echo ========================================
echo PDF转思维导图 - 正常启动模式
echo ========================================
echo.

echo 🚀 启动应用（不自动打开控制台）
echo.

echo 📋 使用说明：
echo   ✅ 应用将正常启动，不会自动打开开发者控制台
echo   🔧 如需调试，请在应用中按 F12 手动打开控制台
echo   📊 实时进度条和动态反馈功能已集成
echo   🎯 支持多种AI API接口配置
echo.

echo 🔧 调试模式：
echo   如需查看详细日志信息，请：
echo   1. 在应用中按 F12 打开开发者工具
echo   2. 切换到 "Console" 标签页
echo   3. 查看详细的处理日志和错误信息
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
echo 📊 请上传PDF文件开始转换
echo 🔧 如需调试，按 F12 打开控制台
echo.

pause
