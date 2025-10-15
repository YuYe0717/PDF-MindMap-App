@echo off
echo ========================================
echo PDF转思维导图 - 实时生成功能测试
echo ========================================
echo.

echo 🚀 实时生成功能已集成！
echo.

echo ✨ 新功能特性：
echo   ✅ 实时进度条显示处理进度
echo   ✅ 动态步骤指示器（解析→AI分析→生成）
echo   ✅ 流畅的动画效果和视觉反馈
echo   ✅ 详细的处理状态提示
echo   ✅ 错误处理和用户友好的提示
echo.

echo 📋 测试步骤：
echo   1. 启动应用后，在AI配置面板选择API类型
echo   2. 配置API密钥（如需要）
echo   3. 上传PDF文件
echo   4. 观察实时进度条和动态步骤指示器
echo   5. 等待思维导图生成完成
echo.

echo 🎯 进度条显示阶段：
echo   📄 0-30%%: PDF文件解析
echo   🤖 30-80%%: AI内容分析
echo   🎨 80-100%%: 思维导图生成
echo.

echo 🔧 如果思维导图仍为空白：
echo   1. 检查浏览器控制台是否有错误信息
echo   2. 确认PDF文件包含可提取的文本内容
echo   3. 尝试使用不同的API类型（本地规则/云端API）
echo   4. 检查网络连接（如使用云端API）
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
echo 📊 请上传PDF文件测试实时生成功能
echo 🎯 观察进度条和步骤指示器的动态效果
echo.

pause
