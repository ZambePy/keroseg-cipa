@echo off
title Instalar skills de design no Claude Code
echo Iniciando o instalador...
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0instalar-skills.ps1"
echo.
echo Codigo de saida: %ERRORLEVEL%
pause
