# LoopLink Native PowerShell Static Web Server with Mobile Wi-Fi Access
$port = 8080
$listener = New-Object System.Net.HttpListener

# Listen on localhost and 127.0.0.1
$listener.Prefixes.Add("http://localhost:$port/")
$listener.Prefixes.Add("http://127.0.0.1:$port/")

# Get Local IP Addresses for Wi-Fi / LAN Mobile Connection
$localIPs = Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -notlike "127.*" -and $_.IPAddress -notlike "169.*" } | Select-Object -ExpandProperty IPAddress

foreach ($ip in $localIPs) {
    try {
        $listener.Prefixes.Add("http://${ip}:${port}/")
    } catch {}
}

try {
    $listener.Start()
} catch {
    Write-Host "Starting with default listener settings."
}

Write-Host "=================================================================="
Write-Host "LoopLink Web Server Started Successfully!"
Write-Host "Computer URL: http://localhost:$port/"

if ($localIPs) {
    Write-Host "Mobile / Tablet Wi-Fi URL:"
    foreach ($ip in $localIPs) {
        Write-Host "   -> http://${ip}:${port}/"
    }
}
Write-Host "=================================================================="

$rootPath = $PSScriptRoot

while ($listener.IsListening) {
    try {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response

        $relativePath = $request.Url.LocalPath
        if ($relativePath -eq "/") {
            $relativePath = "/index.html"
        }

        $localFilePath = Join-Path $rootPath $relativePath

        if (Test-Path $localFilePath -PathType Leaf) {
            $contentBytes = [System.IO.File]::ReadAllBytes($localFilePath)

            # Content types
            $ext = [System.IO.Path]::GetExtension($localFilePath).ToLower()
            switch ($ext) {
                ".html" { $response.ContentType = "text/html; charset=utf-8" }
                ".css"  { $response.ContentType = "text/css; charset=utf-8" }
                ".js"   { $response.ContentType = "application/javascript; charset=utf-8" }
                ".json" { $response.ContentType = "application/json; charset=utf-8" }
                ".png"  { $response.ContentType = "image/png" }
                ".jpg"  { $response.ContentType = "image/jpeg" }
                ".svg"  { $response.ContentType = "image/svg+xml" }
                default { $response.ContentType = "application/octet-stream" }
            }

            $response.ContentLength64 = $contentBytes.Length
            $response.OutputStream.Write($contentBytes, 0, $contentBytes.Length)
        } else {
            $response.StatusCode = 404
            $notFoundBytes = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
            $response.ContentLength64 = $notFoundBytes.Length
            $response.OutputStream.Write($notFoundBytes, 0, $notFoundBytes.Length)
        }
        $response.Close()
    } catch {
        # Listener stopped or exception occurred
    }
}
