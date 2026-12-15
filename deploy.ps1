# Deploy CLIPORA landing page ke GitHub Pages.
# Butuh: git + gh (GitHub CLI) yang sudah login.
#
#   powershell -ExecutionPolicy Bypass -File .\deploy.ps1
#   powershell -ExecutionPolicy Bypass -File .\deploy.ps1 -Repo clipora -Name "CLIPORA"
#
param(
  [string]$Repo = 'cliporavsl.github.io',
  [string]$Name = 'CLIPORA'
)

$ErrorActionPreference = 'Continue'
Set-Location (Split-Path -Parent $MyInvocation.MyCommand.Path)

gh auth status 2>&1 | Out-Null
if ($LASTEXITCODE -ne 0) { throw 'gh belum login. Jalankan: gh auth login' }

$user = (gh api user --jq .login).Trim()
Write-Host "akun : $user"

# repo lokal
if (-not (Test-Path '.git')) {
  git init -q -b main
  git add -A
  git commit -q -m 'CLIPORA landing page'
}

# repo remote
gh api "repos/$user/$Repo" 2>$null | Out-Null
if ($LASTEXITCODE -ne 0) {
  Write-Host "buat : $user/$Repo"
  gh repo create "$Repo" --public --source . --remote origin --push --description $Name
} else {
  git remote get-url origin 2>$null | Out-Null
  if ($LASTEXITCODE -ne 0) { git remote add origin "https://github.com/$user/$Repo.git" }
  git push -u origin main
}

# GitHub Pages dari branch main, folder root
gh api -X POST "repos/$user/$Repo/pages" -f "source[branch]=main" -f "source[path]=/" 2>$null | Out-Null
if ($LASTEXITCODE -ne 0) {
  gh api -X PUT "repos/$user/$Repo/pages" -f "source[branch]=main" -f "source[path]=/" 2>$null | Out-Null
}

$url = "https://$user.github.io/$Repo/"
Write-Host ""
Write-Host "repo : https://github.com/$user/$Repo"
Write-Host "site : $url"
Write-Host ""
Write-Host "Halaman biasanya aktif 1-2 menit setelah push pertama."
