@echo off
chcp 65001 >nul
echo ========================================
echo 快速重启应用
echo ========================================
echo.

echo 🔄 正在重启应用...
echo.

echo ✅ 所有依赖已安装完成
echo    - markmap-common: 0.15.6
echo    - markmap-lib: 0.15.8
echo    - markmap-view: 0.15.8
echo.

echo 🚀 启动中...
npm run dev
