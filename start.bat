@echo off
echo ========================================
echo   时代新安维修手册 - 网页版启动脚本
echo ========================================
echo.
echo 第一步：安装依赖...
cd /d "%~dp0server"
call npm install
if %errorlevel% neq 0 ( echo 请先安装 Node.js (https://nodejs.org) & pause & exit /b )
echo.
echo 第二步：启动后端服务...
start "Server" cmd /c "node app.js"
echo 后端服务已启动 (http://localhost:3000)
echo.
cd /d "%~dp0client"
call npm install
echo.
echo 第三步：启动前端...
start "Client" cmd /c "npx vite --host"
echo 前端已启动 (http://localhost:5173)
echo.
echo ========================================
echo   打开浏览器访问: http://localhost:5173
echo   按 Ctrl+C 停止服务
echo ========================================
pause
