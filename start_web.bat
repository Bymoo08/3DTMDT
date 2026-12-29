@echo off
cd /d "%~dp0"
echo Dang khoi dong may chu 3DTMDT Grand Palazzo tai http://localhost:8124 ...
start "" http://localhost:8124
python serve.py
