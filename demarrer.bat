@echo off
title COO Masterclass - garde cette fenetre ouverte
cd /d "%~dp0"
netstat -ano | findstr /r /c:"127.0.0.1:5190 .*LISTENING" >nul && (
  echo L'application tourne deja. J'ouvre la page.
  start "" http://localhost:5190/
  timeout /t 3 >nul
  exit /b 0
)
where node >nul 2>nul || (
  echo Node.js est introuvable. Installe la version LTS depuis https://nodejs.org puis relance ce fichier.
  pause
  exit /b 1
)
if not exist node_modules\vite (
  echo Premiere installation, patiente une minute...
  call npm install
)
if not exist node_modules\vite (
  echo L'installation a echoue. Verifie ta connexion Internet, puis relance ce fichier.
  pause
  exit /b 1
)
echo.
echo   COO Masterclass : http://localhost:5190
echo.
echo   GARDE CETTE FENETRE OUVERTE pendant que tu travailles.
echo   Si tu la fermes, la page affichera "connexion refusee".
echo.
call npm start
echo.
echo L'application s'est arretee. Si tu vois une erreur au-dessus, copie-la.
pause