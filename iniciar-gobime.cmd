@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Instale o Node.js 24 LTS e tente novamente.
  pause
  exit /b 1
)
if not exist node_modules (
  call npm.cmd ci
  if errorlevel 1 (
    pause
    exit /b 1
  )
)
echo.
echo Gobime Site e CRM - http://127.0.0.1:3000
echo Login administrativo: http://127.0.0.1:3000/login
echo Mantenha esta janela aberta. Para encerrar, pressione Ctrl+C.
echo Se a porta estiver ocupada, use a janela que ja esta executando a Gobime.
echo.
call npm.cmd run db:local
if errorlevel 1 (
  pause
  exit /b 1
)
call npm.cmd run dev
pause
