@echo off
setlocal enabledelayedexpansion

REM Ensure we run from the repo root
cd /d "%~dp0"

if not exist package.json (
  echo [install] No package.json found in %CD%. Aborting.
  exit /b 1
)

where node >nul 2>&1
if %errorlevel% neq 0 (
  echo [install] Node.js is required but not found on PATH.
  exit /b 1
)

where npm >nul 2>&1
if %errorlevel% neq 0 (
  echo [install] npm is required but not found on PATH.
  exit /b 1
)

echo [install] Installing workspace dependencies...
call npm install
if %errorlevel% neq 0 (
  echo [install] npm install failed with error %errorlevel%.
  exit /b %errorlevel%
)

echo [install] Dependencies installed successfully.
exit /b 0
