# Publica o site no GitHub Pages.
#
# Antes de rodar:
# 1. Crie um repositório PÚBLICO e VAZIO no GitHub (sem README, sem .gitignore).
# 2. Tenha em mãos seu usuário e o e-mail cadastrado no GitHub.
#
# Uso:
#   .\publicar.ps1 -Usuario seuusuario -Email seu@email.com
#   .\publicar.ps1 -Usuario seuusuario -Email seu@email.com -Repositorio calc-obra -Nome "Seu Nome"
#
# Na primeira vez o Git vai abrir o navegador para você autorizar o envio.

param(
  [Parameter(Mandatory = $true)][string]$Usuario,
  [Parameter(Mandatory = $true)][string]$Email,
  [string]$Repositorio = 'calc-obra',
  [string]$Nome = ''
)

$ErrorActionPreference = 'Stop'
$git = 'C:\Program Files\Git\cmd\git.exe'
if (-not (Test-Path $git)) { $git = 'git' }
if (-not $Nome) { $Nome = $Usuario }

& $git config user.name $Nome
& $git config user.email $Email

& $git add -A
$pendente = & $git status --porcelain
if ($pendente) {
  & $git commit -m 'Primeira versao do site de calculadoras'
} else {
  Write-Host 'Nada novo para commit.'
}

& $git remote remove origin 2>$null
& $git remote add origin "https://github.com/$Usuario/$Repositorio.git"
& $git branch -M main
& $git push -u origin main

Write-Host ''
Write-Host 'Enviado. Agora configure no GitHub:' -ForegroundColor Green
Write-Host '  Settings > Pages > Source: GitHub Actions'
Write-Host '  Settings > Secrets and variables > Actions > Variables:'
Write-Host "    SITE_URL  = https://$Usuario.github.io"
if ($Repositorio -eq "$Usuario.github.io") {
  Write-Host '    SITE_BASE = (deixe vazio)'
} else {
  Write-Host "    SITE_BASE = /$Repositorio"
}
Write-Host ''
Write-Host "Depois disso o site abre em: https://$Usuario.github.io/$Repositorio/"
