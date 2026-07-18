@echo off
cd /d "%~dp0server"
echo 正在启动服务...
start /min "RepairManualServer" node app.js
timeout /t 3 /nobreak >nul
start http://localhost:3000
echo 网页已打开，如果空白请刷新一下
exit
