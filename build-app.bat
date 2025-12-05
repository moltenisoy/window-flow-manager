@echo off
setlocal enabledelayedexpansion

REM ============================================================================
REM Window Flow Manager - Unified Build Script
REM ============================================================================
REM This script handles dependency installation, building the project, and
REM packaging it into a standalone executable (.exe).
REM ============================================================================

cd /d "%~dp0"
set "LOG=%CD%\build.log"
if exist "%LOG%" del /f /q "%LOG%"

call :log "[init] Starting build process..."

REM ----------------------------------------------------------------------------
REM 1. Environment Checks
REM ----------------------------------------------------------------------------

if not exist package.json (
  call :log "[error] No package.json found in %CD%. Aborting."
  exit /b 1
)

where node >nul 2>&1
if %errorlevel% neq 0 (
  call :log "[error] Node.js is required but not found on PATH."
  exit /b 1
)

where npm >nul 2>&1
if %errorlevel% neq 0 (
  call :log "[error] npm is required but not found on PATH."
  exit /b 1
)

REM ----------------------------------------------------------------------------
REM 2. Dependency Installation
REM ----------------------------------------------------------------------------

call :log "[install] Checking dependencies..."

REM Prefer clean install if lockfile exists, otherwise standard install
if exist package-lock.json (
  call :log "[install] package-lock.json found. Running npm ci..."
  call npm ci >>"%LOG%" 2>&1
  if !errorlevel! neq 0 (
    call :log "[warning] npm ci failed. Retrying with cache clean and fresh install..."
    if exist node_modules rmdir /s /q node_modules
    call npm cache clean --force >>"%LOG%" 2>&1
    call npm install >>"%LOG%" 2>&1
    if !errorlevel! neq 0 (
      call :log "[error] Dependency installation failed. Check %LOG%."
      exit /b !errorlevel!
    )
  )
) else (
  call :log "[install] No lockfile. Running npm install..."
  call npm install >>"%LOG%" 2>&1
  if !errorlevel! neq 0 (
    call :log "[error] npm install failed. Check %LOG%."
    exit /b !errorlevel!
  )
)

REM ----------------------------------------------------------------------------
REM 3. Build Process
REM ----------------------------------------------------------------------------

call :log "[build] Cleaning previous build artifacts..."
if exist dist rmdir /s /q dist

call :log "[build] Running production build..."
call npm run build >>"%LOG%" 2>&1
if %errorlevel% neq 0 (
  call :log "[error] Build failed. Check %LOG%."
  exit /b %errorlevel%
)

if not exist dist (
  call :log "[error] Build completed but 'dist' directory is missing."
  exit /b 1
)

REM ----------------------------------------------------------------------------
REM 4. Packaging Executable (Electron)
REM ----------------------------------------------------------------------------

call :log "[package] Building Electron app for Windows..."

REM Run the electron build script defined in package.json
call npm run build:win >>"%LOG%" 2>&1
if %errorlevel% neq 0 (
  call :log "[error] Electron build failed. Check %LOG%."
  exit /b %errorlevel%
)

call :log "[success] Build complete! Installer created at:"
call :log "          dist-electron\Window Flow Manager Setup 0.0.0.exe"
call :log "          (Run this to install the application)"

exit /b 0

REM ----------------------------------------------------------------------------
REM Helper Functions
REM ----------------------------------------------------------------------------
:log
set MSG=%~1
echo %MSG%
echo %DATE% %TIME% %MSG%>>"%LOG%"
exit /b 0
