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
REM 4. Packaging Executable
REM ----------------------------------------------------------------------------

set "SERVE_SCRIPT=%TEMP%\spark-serve-dist.js"
set "PKG_TARGET=node18-win-x64"
set "OUTPUT_EXE=%CD%\dist\window-flow-manager.exe"

call :log "[package] Generating server script..."

REM Create a minimal static file server script
>"%SERVE_SCRIPT%" echo const http = require("http");
>>"%SERVE_SCRIPT%" echo const path = require("path");
>>"%SERVE_SCRIPT%" echo const fs = require("fs");
>>"%SERVE_SCRIPT%" echo const distDir = path.join(__dirname, "dist");
>>"%SERVE_SCRIPT%" echo const mime = {".html":"text/html",".js":"application/javascript",".css":"text/css",".json":"application/json",".png":"image/png",".jpg":"image/jpeg",".jpeg":"image/jpeg",".gif":"image/gif",".svg":"image/svg+xml",".ico":"image/x-icon",".webp":"image/webp",".woff":"font/woff",".woff2":"font/woff2",".ttf":"font/ttf"};
>>"%SERVE_SCRIPT%" echo const port = process.env.PORT || 4173;
>>"%SERVE_SCRIPT%" echo const send = (res, status, body, type = "text/plain") => {res.writeHead(status, {"Content-Type": type});res.end(body);};
>>"%SERVE_SCRIPT%" echo http.createServer((req, res) => {const urlPath = req.url.split("?")[0];let filePath = path.join(distDir, urlPath.replace(/^\//, ""));if (urlPath.endsWith("/")) filePath = path.join(distDir, urlPath, "index.html");if (!filePath.startsWith(distDir)) return send(res, 403, "Forbidden");fs.stat(filePath, (err, stats) => {if (err || !stats.isFile()) {const fallback = path.join(distDir, "index.html");return fs.readFile(fallback, (err2, data) => err2 ? send(res, 404, "Not found") : send(res, 200, data, "text/html"));}const ext = path.extname(filePath).toLowerCase();const type = mime[ext] || "application/octet-stream";fs.readFile(filePath, (readErr, data) => readErr ? send(res, 500, "Server error") : send(res, 200, data, type));});}).listen(port, () => console.log(`Serving dist on http://localhost:${port}`));

call :log "[package] Packaging executable (target: %PKG_TARGET%)..."

REM Use npx pkg to package the script and assets
call npx pkg "%SERVE_SCRIPT%" --targets %PKG_TARGET% --output "%OUTPUT_EXE%" --assets "dist\**\*" >>"%LOG%" 2>&1
if %errorlevel% neq 0 (
  call :log "[error] Packaging failed. Check %LOG%."
  exit /b %errorlevel%
)

call :log "[success] Build complete! Executable created at:"
call :log "          %OUTPUT_EXE%"
call :log "          (Run this exe to start the application)"

exit /b 0

REM ----------------------------------------------------------------------------
REM Helper Functions
REM ----------------------------------------------------------------------------
:log
set MSG=%~1
echo %MSG%
echo %DATE% %TIME% %MSG%>>"%LOG%"
exit /b 0
