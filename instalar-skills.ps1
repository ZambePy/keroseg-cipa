# Instala as skills de design no Claude Code (nível do usuário: valem para todos os projetos).
# Executado pelo Claude a pedido do dono do projeto em 06/12/2026. Pode rodar de novo para atualizar.
$ErrorActionPreference = "Continue"
$log = Join-Path $PSScriptRoot "instalar-skills.log"
Start-Transcript -Path $log -Force | Out-Null

Write-Host "== 1/3 impeccable (pbakaus/impeccable), nivel do usuario, com hooks ==" -ForegroundColor Cyan
npx -y impeccable@latest install --global -y --providers=claude-code

Write-Host "== 2/3 emilkowalski/skills (animate, emil-design-eng, review-animations...) ==" -ForegroundColor Cyan
npx -y skills@latest add emilkowalski/skills -g -y

Write-Host "== 3/3 Leonxlnx/taste-skill (design-taste-frontend) ==" -ForegroundColor Cyan
npx -y skills@latest add https://github.com/Leonxlnx/taste-skill --skill "design-taste-frontend" -g -y

Write-Host ""
Write-Host "== Skills instaladas em $env:USERPROFILE\.claude\skills ==" -ForegroundColor Green
Get-ChildItem (Join-Path $env:USERPROFILE ".claude\skills") -ErrorAction SilentlyContinue | Select-Object Name, LastWriteTime | Format-Table -AutoSize
Write-Host "Log completo em $log"
Stop-Transcript | Out-Null
Write-Host ""
Write-Host "Pronto. Pode fechar esta janela." -ForegroundColor Green
Read-Host "Pressione Enter para fechar"
