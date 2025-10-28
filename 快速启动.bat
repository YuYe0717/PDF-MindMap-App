@echo off
chcp 65001 >nul
echo ============================================
echo    PDF思维导图生成器 - 模块化版本 v2.0
echo ============================================
echo.

:: 检查Node.js
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ 错误：未找到Node.js
    echo    请访问 https://nodejs.org/ 下载并安装
    pause
    exit /b 1
)

:: 显示Node版本
echo ✅ Node.js 已安装
node -v

:: 检查依赖
if not exist "node_modules" (
    echo.
    echo 📦 首次运行，正在安装依赖...
    call npm install
    if %errorlevel% neq 0 (
        echo ❌ 依赖安装失败
        pause
        exit /b 1
    )
)

echo.
echo 🚀 启动开发服务器...
echo.
echo 📱 正常模式: http://localhost:3000
echo 🧪 测试模式: http://localhost:3000?mode=test
echo.
echo 提示：在浏览器右上角可以切换模式
echo.
echo ============================================
echo.

start http://localhost:3000
npm start

pause










