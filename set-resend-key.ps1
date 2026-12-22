# Connects the website's emails (password reset links and so on) to Resend.
# Puts your Resend API key and "from" address into apps/api/.env.
# Run it from this folder:   powershell -ExecutionPolicy Bypass -File .\set-resend-key.ps1
# The key is typed hidden and is never shown. Run it again any time you make a new key.
# Afterwards, restart the API (the "PrintBaskets API" terminal) so it picks up the change.

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$file = "$root\apps\api\.env"

$secure = Read-Host -Prompt 'Paste your Resend API key (it starts with re_), then press Enter' -AsSecureString
$ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try { $key = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr) } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr) }
$key = $key.Trim()
if ([string]::IsNullOrEmpty($key)) { Write-Host 'No key pasted - nothing changed.'; exit 1 }
if (-not $key.StartsWith('re_')) { Write-Host 'That does not look like a Resend API key (they start with re_) - nothing changed.'; exit 1 }

Write-Host ''
Write-Host 'Which address should emails come from?'
Write-Host '  - Once your domain is verified in Resend, use one on it, e.g. noreply@printbaskets.co.uk'
Write-Host '  - Before that, press Enter to use Resend''s test address (it can only email your own Resend login email)'
$from = (Read-Host -Prompt 'From address').Trim()
if ([string]::IsNullOrEmpty($from)) { $from = 'onboarding@resend.dev' }
if ($from -notmatch '^[^@\s<>"]+@[^@\s<>"]+\.[^@\s<>"]+$') { Write-Host 'That is not an email address - nothing changed.'; exit 1 }

$values = [ordered]@{
  SMTP_HOST     = 'smtp.resend.com'
  SMTP_PORT     = '465'
  SMTP_USER     = 'resend'
  SMTP_PASSWORD = $key
  SMTP_FROM     = "`"PrintBaskets <$from>`""
}

$text = [IO.File]::ReadAllText($file)
foreach ($name in $values.Keys) {
  $line = "$name=$($values[$name])"
  if ($text -match "(?m)^$name=") {
    $text = [regex]::Replace($text, "(?m)^$name=[^\r\n]*", { param($m) $line })
  } else {
    $text = $text.TrimEnd() + "`r`n$line`r`n"
  }
}
[IO.File]::WriteAllText($file, $text, (New-Object System.Text.UTF8Encoding($false)))
Write-Host ''
Write-Host "Done. Resend is set up in $file (emails will come from $from)."
Write-Host 'Now restart the API so it starts sending real emails.'
