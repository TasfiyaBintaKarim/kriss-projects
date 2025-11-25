@echo off
cd /d e:\Python\kriss-projects
echo Current directory: %cd%
echo.
echo Installing npm dependencies...
"C:\Program Files\nodejs\npm.cmd" install
echo.
echo Installation complete!
pause
