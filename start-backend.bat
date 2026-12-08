@echo off
cd /d "%~dp0"
npm run dev -- --hostname 0.0.0.0 --port 3000
