@echo off
setlocal enabledelayedexpansion

REM Contingency build script to handle dependency/module hiccups.
cd /d "%~dp0"

if not exist package.json (
  echo [contingency] No package.json found. Aborting.
  exit /b 1
)

where node >nul 2>&1
if %errorlevel% neq 0 (
  echo [contingency] Node.js missing from PATH.
  exit /b 1
)
where npm >nul 2>&1
if %errorlevel% neq 0 (
  echo [contingency] npm missing from PATH.
  exit /b 1
)

set LOG=%CD%\build-contingency.log
if exist "%LOG%" del /f /q "%LOG%"

call :log "[contingency] Starting contingency build flow"

REM Try clean install (lockfile-friendly)
if exist package-lock.json (
  call :log "[contingency] Running npm ci (lockfile present)"
  call npm ci >>"%LOG%" 2>&1
  if %errorlevel% neq 0 goto retry_install
) else (
  call :log "[contingency] Running npm install (no lockfile)"
  call npm install >>"%LOG%" 2>&1
  if %errorlevel% neq 0 goto retry_install
)

goto build

:retry_install
call :log "[contingency] Initial install failed (code %errorlevel%). Retrying after cache clean and node_modules removal."
if exist node_modules (
  rmdir /s /q node_modules >>"%LOG%" 2>&1
)
call npm cache clean --force >>"%LOG%" 2>&1
call npm install >>"%LOG%" 2>&1
if %errorlevel% neq 0 (
  call :log "[contingency] Install failed again (code %errorlevel%). See %LOG% for details."
  exit /b %errorlevel%
)

:build
call :log "[contingency] Running production build (npm run build)"
call npm run build >>"%LOG%" 2>&1
if %errorlevel% neq 0 (
  call :log "[contingency] Build failed (code %errorlevel%). See %LOG%"
  exit /b %errorlevel%
)

call :log "[contingency] Build succeeded. Consider running build-exe.bat to package the exe."
exit /b 0

:log
set MSG=%~1
echo %MSG%
echo %DATE% %TIME% %MSG%>>"%LOG%"
exit /b 0
