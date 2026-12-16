@echo off
setlocal EnableExtensions EnableDelayedExpansion
title Publicar o site no GitHub
cd /d "%~dp0"

echo.
echo ==================================================
echo   Publicar o site Maurizio Casalaspro no GitHub
echo ==================================================
echo.

where git >nul 2>nul
if errorlevel 1 goto :sem_git

rem ---------- Repositorio local ----------
if exist ".git" goto :tem_repo
echo Criando o repositorio local...
git init >nul
git symbolic-ref HEAD refs/heads/main
:tem_repo

rem ---------- Nome e e-mail que aparecem nas alteracoes ----------
set "GIT_NOME="
for /f "delims=" %%i in ('git config user.name 2^>nul') do set "GIT_NOME=%%i"
if defined GIT_NOME goto :tem_nome
set /p "GIT_NOME=Seu nome, para registrar as alteracoes: "
git config user.name "!GIT_NOME!"
:tem_nome

set "GIT_EMAIL="
for /f "delims=" %%i in ('git config user.email 2^>nul') do set "GIT_EMAIL=%%i"
if defined GIT_EMAIL goto :tem_email
set /p "GIT_EMAIL=Seu e-mail da conta do GitHub: "
git config user.email "!GIT_EMAIL!"
:tem_email

rem ---------- Endereco do repositorio no GitHub ----------
git remote get-url origin >nul 2>nul
if not errorlevel 1 goto :enviar

rem Se o GitHub CLI estiver instalado e logado, oferece criar o repositorio
where gh >nul 2>nul
if errorlevel 1 goto :pedir_url
gh auth status >nul 2>nul
if errorlevel 1 goto :pedir_url
echo.
set "CRIAR=N"
set /p "CRIAR=Criar o repositorio no GitHub agora? S ou N: "
if /i not "!CRIAR!"=="S" goto :pedir_url
set "NOME_REPO=site-mauriziocasalaspro"
set /p "NOME_REPO=Nome do repositorio, ENTER para site-mauriziocasalaspro: "
call :registrar
echo Criando o repositorio e enviando os arquivos...
gh repo create "!NOME_REPO!" --public --source . --remote origin --push
if errorlevel 1 goto :erro_envio
goto :pages

:pedir_url
echo.
echo Crie um repositorio VAZIO em https://github.com/new
echo   - nao marque "Add a README file"
echo   - depois copie o endereco que termina em .git
echo.
set "REPO_URL="
set /p "REPO_URL=Cole aqui o endereco do repositorio: "
if not defined REPO_URL goto :pedir_url
git remote add origin "!REPO_URL!"
if errorlevel 1 goto :erro_envio

:enviar
call :registrar
rem Traz antes o que tiver sido mudado direto no site do GitHub
git ls-remote --exit-code --heads origin main >/dev/null 2>nul
if errorlevel 1 goto :push
git pull --rebase --autostash origin main
if errorlevel 1 goto :erro_envio
:push
echo.
echo Enviando para o GitHub. Na primeira vez pode abrir uma janela para entrar na sua conta...
git push -u origin main
if errorlevel 1 goto :erro_envio

:pages
rem Tenta ligar o GitHub Pages sozinho, se o GitHub CLI estiver disponivel
where gh >nul 2>nul
if not errorlevel 1 gh api -X POST "repos/{owner}/{repo}/pages" -f "source[branch]=main" -f "source[path]=/" >nul 2>nul

echo.
echo ==================================================
echo   Pronto. O site foi enviado para o GitHub.
echo ==================================================
echo.
echo Se o GitHub Pages ainda nao estiver ligado:
echo   no repositorio, abra Settings ^> Pages,
echo   em "Source" escolha "Deploy from a branch",
echo   branch "main", pasta "/ root", e clique em Save.
echo.
echo Em 1 ou 2 minutos o site aparece em:
echo   https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/
echo.
echo Para enviar alteracoes depois, e so rodar este arquivo de novo.
echo.
pause
exit /b 0

rem ---------- Sub-rotina: registra as alteracoes ----------
:registrar
git add -A
git diff --cached --quiet
if errorlevel 1 goto :fazer_commit
echo Nenhuma alteracao nova para registrar.
exit /b 0
:fazer_commit
git commit -m "Atualiza o site" >nul
echo Alteracoes registradas.
exit /b 0

:erro_envio
echo.
echo [ERRO] Nao foi possivel enviar ao GitHub.
echo   - Confira o endereco do repositorio com: git remote -v
echo   - Para trocar o endereco: git remote set-url origin NOVO-ENDERECO
echo   - Se o repositorio no GitHub ja tinha arquivos, crie outro vazio
echo     ou rode: git pull --rebase origin main  e depois este arquivo de novo.
echo   - Se apareceu uma tela de login, entre na sua conta e rode de novo.
echo.
pause
exit /b 1

:sem_git
echo [ERRO] O Git nao esta instalado neste computador.
echo Baixe e instale em https://git-scm.com/download/win
echo Depois feche esta janela e rode este arquivo de novo.
echo.
pause
exit /b 1
