@echo off
title 时代新安维修手册 - 公网服务
cd /d "%~dp0server"
echo [1/3] 启动本地服务...
start /min "RepairManualServer" node app.js
timeout /t 3 /nobreak >nul
echo [2/3] 创建公网隧道...
echo 正在连接到 localtunnel，可能需要几秒钟...
start /min "LocalTunnel" cmd /c "npx.cmd lt --port 3000 --subdomain repair-manual"
timeout /t 8 /nobreak >nul
echo.
echo ========================================
echo   ✅ 服务已启动！
echo.
echo   本地访问: http://localhost:3000
echo   公网访问: https://repair-manual.loca.lt
echo.
echo   手机/任何设备打开上面公网地址即可
echo   注意：电脑不能关机/休眠
echo ========================================
echo.
start https://repair-manual.loca.lt
pause
