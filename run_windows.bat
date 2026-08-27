@echo off
title AI Agent - Local Server Launcher
color 0b

echo =========================================================
echo                   AI AGENT LAUNCHER
echo      Python + FastAPI + LM Studio Local LLM
echo      Author: Urooj Fatima ^| Internship: Learn Depth
echo      Assigned by: Skill Nebula Pvt Ltd
echo =========================================================
echo.

:: 1. Check Python installation
where python >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Python is not found in your PATH.
    echo Please download and install Python from https://www.python.org/
    echo Make sure to check "Add Python to PATH" during installation.
    pause
    exit /b 1
)

:: 2. Check / Create Virtual Environment
if not exist "venv" (
    echo [*] Creating Python virtual environment (venv)...
    python -m venv venv
    if %errorlevel% neq 0 (
        echo [ERROR] Failed to create virtual environment.
        pause
        exit /b 1
    )
    echo [OK] Virtual environment created successfully.
) else (
    echo [*] Virtual environment found.
)

:: 3. Activate Virtual Environment
echo [*] Activating virtual environment...
call venv\Scripts\activate.bat

:: 4. Install / Update Dependencies
echo [*] Installing dependencies from backend\requirements.txt...
pip install -r backend\requirements.txt
if %errorlevel% neq 0 (
    echo [ERROR] Dependency installation failed.
    pause
    exit /b 1
)

:: 5. Create .env if not present
if not exist ".env" (
    if exist ".env.example" (
        echo [*] Creating .env file from .env.example...
        copy .env.example .env >nul
    )
)

:: 6. Launch FastAPI Server
echo.
echo =========================================================
echo [OK] Starting FastAPI backend on http://127.0.0.1:8000
echo [*] Make sure LM Studio local server is running on
echo     http://127.0.0.1:1234/v1
echo.
echo [*] Press Ctrl+C in this window to stop the server.
echo =========================================================
echo.

uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
pause
