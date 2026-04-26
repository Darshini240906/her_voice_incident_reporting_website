@echo off
cd /d "%~dp0"
start cmd /k "echo Starting Ollama... && ollama serve"
timeout /t 2 /nobreak > nul
start cmd /k "echo Starting HerVoice backend... && npm start"
timeout /t 2 /nobreak > nul
start "" "http://localhost:3000"
