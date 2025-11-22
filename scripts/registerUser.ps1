# scripts/registerUser.ps1
# PowerShell script to register a test user via the backend API
# Ensure the backend is running on http://localhost:5000

$apiUrl = "http://localhost:5000/api/auth/register"
$payload = @{
    email = "test@example.com"
    password = "test123"
    name = "Test User"
    role = "editor"
} | ConvertTo-Json

Write-Host "Registering test user..."

# Use curl.exe (the Windows binary) to avoid PowerShell's Invoke-WebRequest issues
curl.exe -X POST $apiUrl -H "Content-Type: application/json" -d $payload

Write-Host "Done."
