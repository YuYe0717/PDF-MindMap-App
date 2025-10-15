@echo off
chcp 65001 >nul
color 0E

echo ========================================
echo   PDF思维导图 - 轻量启动模式
echo ========================================
echo.
echo 选择启动模式:
echo.
echo [1] 仅启动Vite服务器 (在浏览器中测试)
echo [2] 启动完整应用 (Vite + Electron)
echo [3] 退出
echo.

set /p choice="请输入选项 (1/2/3): "

cd /d E:\PDF-MindMap-App

if "%choice%"=="1" (
    echo.
    echo 正在启动Vite服务器...
    echo 启动后访问: http://localhost:3000
    echo.
    npm run dev:renderer
) else if "%choice%"=="2" (
    echo.
    echo 正在启动完整应用...
    echo 这会占用较多资源，建议关闭Cursor后运行
    echo.
    pause
    npm run dev
) else (
    echo.
    echo 已取消启动
)

pause




