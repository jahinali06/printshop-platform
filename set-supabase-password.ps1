# Puts your Supabase database password into the two .env files (apps/api/.env and packages/database/.env).
# Run it from this folder:   powershell -ExecutionPolicy Bypass -File .\set-supabase-password.ps1
# The password is typed hidden, is never shown, and symbols such as @ # / ? are handled for you.
# Run it again any time you change the password in Supabase.

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$files = @("$root\apps\api\.env", "$root\packages\database\.env")

$secure = Read-Host -Prompt 'Type your Supabase database password, then press Enter' -AsSecureString
$ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try { $plain = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr) } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr) }
if ([string]::IsNullOrEmpty($plain)) { Write-Host 'No password typed - nothing changed.'; exit 1 }
$encoded = [Uri]::EscapeDataString($plain)

$utf8 = New-Object System.Text.UTF8Encoding($false)
foreach ($f in $files) {
  $text = [IO.File]::ReadAllText($f)
  # Replace whatever sits between "postgres.<project>:" and "@...supabase.com" on the two Supabase lines.
  $new = [regex]::Replace($text, '(?m)^((?:DATABASE_URL|DIRECT_URL)="postgresql://postgres\.[a-z0-9]+:).*(@[a-z0-9-]+\.pooler\.supabase\.com:)',
    { param($m) $m.Groups[1].Value + $encoded + $m.Groups[2].Value })
  [IO.File]::WriteAllText($f, $new, $utf8)
  Write-Host "Updated $f"
}
Write-Host 'Done. Your password is saved in both files. You can close this window.'
