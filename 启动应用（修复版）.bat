@echo off
echo ========================================
echo 启动PDF思维导图生成器（修复版）
echo ========================================
echo.

echo 🔧 修复内容：
echo   ✅ 降级markmap到稳定版本 0.15.4
echo   ✅ 添加markmap-common依赖
echo   ✅ 更新通义千问API为兼容模式
echo   ✅ 优化思维导图提示词
echo   ✅ 修复API调用方式
echo.

echo 🚀 正在启动应用...
echo.

echo 📋 使用说明：
echo   1. 选择通义千问API类型
echo   2. 输入您的API密钥（sk-开头的密钥）
echo   3. 上传PDF文件
echo   4. 等待AI生成思维导图
echo.

echo ⚠️  注意事项：
echo   - 请确保网络连接正常
echo   - 通义千问API密钥需要在阿里云DashScope获取
echo   - 如遇到问题，请检查API密钥和网络连接
echo.

echo 启动中...
npm run dev
