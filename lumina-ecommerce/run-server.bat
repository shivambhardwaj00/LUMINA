@echo off
title LUMINA E-Commerce Server
echo ==============================================
echo   Lumina E-Commerce Server Startup Helper
echo ==============================================
echo.
echo Make sure your local MySQL server is running!
echo (MySQL user: root, password: vipin has been configured in server.js)
echo.
echo Starting Node server using portable Node...
echo.
".\node-portable\node-v20.11.1-win-x64\node.exe" server.js
pause
