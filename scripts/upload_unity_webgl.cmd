@echo off
setlocal enabledelayedexpansion

REM === Config (edit these if your paths change) ===
set "BUILD_DIR=C:\Users\hisha\grad\WebGLBuild\Build"
set "BUCKET=grad-upload2026"
set "PREFIX=unity"
set "LOADER_HTML=C:\Users\hisha\Desktop\grad\gradGithub\unity-webgl-loader.html"

REM === Check AWS CLI ===
where aws >nul 2>nul
if errorlevel 1 (
  echo ERROR: AWS CLI not found in PATH. Install AWS CLI v2.
  exit /b 1
)

REM === Validate files ===
set "MISSING="
if not exist "%LOADER_HTML%" set "MISSING=%MISSING% %LOADER_HTML%"
if not exist "%BUILD_DIR%\WebGLBuild.loader.js" set "MISSING=%MISSING% %BUILD_DIR%\WebGLBuild.loader.js"
if not exist "%BUILD_DIR%\WebGLBuild.framework.js.br" set "MISSING=%MISSING% %BUILD_DIR%\WebGLBuild.framework.js.br"
if not exist "%BUILD_DIR%\WebGLBuild.data.br" set "MISSING=%MISSING% %BUILD_DIR%\WebGLBuild.data.br"
if not exist "%BUILD_DIR%\WebGLBuild.wasm.br" set "MISSING=%MISSING% %BUILD_DIR%\WebGLBuild.wasm.br"

if not "%MISSING%"=="" (
  echo ERROR: Missing required files:%MISSING%
  exit /b 1
)

REM === Upload HTML loader ===
aws s3 cp "%LOADER_HTML%" "s3://%BUCKET%/%PREFIX%/index.html" --content-type text/html
if errorlevel 1 exit /b 1

REM === Upload build files ===
aws s3 cp "%BUILD_DIR%\WebGLBuild.loader.js" "s3://%BUCKET%/%PREFIX%/WebGLBuild.loader.js" --content-type application/javascript
if errorlevel 1 exit /b 1

aws s3 cp "%BUILD_DIR%\WebGLBuild.framework.js.br" "s3://%BUCKET%/%PREFIX%/WebGLBuild.framework.js.br" --content-type application/javascript --content-encoding br
if errorlevel 1 exit /b 1

aws s3 cp "%BUILD_DIR%\WebGLBuild.data.br" "s3://%BUCKET%/%PREFIX%/WebGLBuild.data.br" --content-type application/octet-stream --content-encoding br
if errorlevel 1 exit /b 1

aws s3 cp "%BUILD_DIR%\WebGLBuild.wasm.br" "s3://%BUCKET%/%PREFIX%/WebGLBuild.wasm.br" --content-type application/wasm --content-encoding br
if errorlevel 1 exit /b 1

echo Upload complete.
exit /b 0
