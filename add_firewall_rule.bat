@echo off
netsh advfirewall firewall add rule name="RepairManual-3000" dir=in action=allow protocol=TCP localport=3000
echo 防火墙规则已添加
pause
