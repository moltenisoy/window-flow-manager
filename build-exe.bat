@echo off
setlocal enabledelayedexpansion

REM Build the project and package a static-server executable that serves the built assets.
cd /d "%~dp0"

if not exist package.json (
  echo [build] No package.json found in %CD%. Aborting.
  exit /b 1
)

where node >nul 2>&1
if %errorlevel% neq 0 (
  echo [build] Node.js is required but not found on PATH.
  exit /b 1
)

where npm >nul 2>&1
if %errorlevel% neq 0 (
  echo [build] npm is required but not found on PATH.
  exit /b 1
)

echo [build] Installing dependencies (if needed)...
call npm install
if %errorlevel% neq 0 (
  echo [build] npm install failed with error %errorlevel%.
  exit /b %errorlevel%
)

echo [build] Running production build...
call npm run build
if %errorlevel% neq 0 (
  echo [build] Build failed with error %errorlevel%.
  exit /b %errorlevel%
)

set "SERVE_SCRIPT=%TEMP%\spark-serve-dist.js"

echo [build] Preparing temporary static server script at %SERVE_SCRIPT%...
>"%SERVE_SCRIPT%" echo const http = require("http");
>>"%SERVE_SCRIPT%" echo const path = require("path");
>>"%SERVE_SCRIPT%" echo const fs = require("fs");
>>"%SERVE_SCRIPT%" echo const distDir = path.join(__dirname, "dist");
>>"%SERVE_SCRIPT%" echo const mime = {".html":"text/html",".js":"application/javascript",".css":"text/css",".json":"application/json",".png":"image/png",".jpg":"image/jpeg",".jpeg":"image/jpeg",".gif":"image/gif",".svg":"image/svg+xml",".ico":"image/x-icon",".webp":"image/webp",".woff":"font/woff",".woff2":"font/woff2",".ttf":"font/ttf"};
>>"%SERVE_SCRIPT%" echo const port = process.env.PORT || 4173;
>>"%SERVE_SCRIPT%" echo const send = (res, status, body, type = "text/plain") => {res.writeHead(status, {"Content-Type": type});res.end(body);};
>>"%SERVE_SCRIPT%" echo http.createServer((req, res) => {const urlPath = req.url.split("?")[0];let filePath = path.join(distDir, urlPath.replace(/^\//, ""));if (urlPath.endsWith("/")) filePath = path.join(distDir, urlPath, "index.html");if (!filePath.startsWith(distDir)) return send(res, 403, "Forbidden");fs.stat(filePath, (err, stats) => {if (err || !stats.isFile()) {const fallback = path.join(distDir, "index.html");return fs.readFile(fallback, (err2, data) => err2 ? send(res, 404, "Not found") : send(res, 200, data, "text/html"));}const ext = path.extname(filePath).toLowerCase();const type = mime[ext] || "application/octet-stream";fs.readFile(filePath, (readErr, data) => readErr ? send(res, 500, "Server error") : send(res, 200, data, type));});}).listen(port, () => console.log(`Serving dist on http://localhost:${port}`));

set "PKG_TARGET=node18-win-x64"
set "OUTPUT_EXE=%CD%\dist\window-flow-manager.exe"

if not exist dist (
  echo [build] dist directory missing; build may have failed.
  exit /b 1
)

if exist "%OUTPUT_EXE%" del /f /q "%OUTPUT_EXE%"

echo [build] Packaging executable with pkg (target: %PKG_TARGET%)...
call npx pkg "%SERVE_SCRIPT%" --targets %PKG_TARGET% --output "%OUTPUT_EXE%" --assets "%CD%\dist\**\*"
if %errorlevel% neq 0 (
  echo [build] pkg failed with error %errorlevel%.
  exit /b %errorlevel%
)

echo [build] Executable generated at %OUTPUT_EXE%.
exit /b 0
