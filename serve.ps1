param(
    [int]$Port = 5500,
    [string]$Root = "."
)

$ErrorActionPreference = "Stop"

# Normalize root path
$Root = [System.IO.Path]::GetFullPath($Root)

$listener = New-Object System.Net.HttpListener
$prefix = "http://127.0.0.1:$Port/"
$listener.Prefixes.Add($prefix)

try {
    $listener.Start()
} catch {
    Write-Error "Port $Port band yoki ruxsat yo'q. Boshqa portni tanlab ko'ring."
    exit 1
}

Write-Host "Serving '$Root' at $prefix"

$mime = @{
  ".html" = "text/html; charset=utf-8"
  ".htm"  = "text/html; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".png"  = "image/png"
  ".jpg"  = "image/jpeg"
  ".jpeg" = "image/jpeg"
  ".gif"  = "image/gif"
  ".svg"  = "image/svg+xml"
  ".ico"  = "image/x-icon"
  ".txt"  = "text/plain; charset=utf-8"
  ".woff" = "font/woff"
  ".woff2"= "font/woff2"
}

function Get-ContentType($path) {
    $ext = [System.IO.Path]::GetExtension($path).ToLower()
    if ($mime.ContainsKey($ext)) { return $mime[$ext] } else { return "application/octet-stream" }
}

# Graceful shutdown on Ctrl+C
$stop = $false
$null = Register-EngineEvent PowerShell.Exiting -Action { $global:stop = $true }

while ($listener.IsListening -and -not $stop) {
    try {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response

        $relPath = [uri]::UnescapeDataString($request.Url.AbsolutePath.TrimStart('/'))
        if ([string]::IsNullOrWhiteSpace($relPath)) { $relPath = "index.html" }
        $filePath = Join-Path $Root $relPath

        if (Test-Path $filePath) {
            if ((Get-Item $filePath).PSIsContainer) {
                $filePath = Join-Path $filePath "index.html"
            }
        }

        if (Test-Path $filePath -PathType Leaf) {
            try {
                $bytes = [System.IO.File]::ReadAllBytes($filePath)
                $response.ContentType = Get-ContentType $filePath
                $response.AddHeader("Cache-Control", "no-cache")
                $response.StatusCode = 200
                $response.ContentLength64 = $bytes.Length
                $response.OutputStream.Write($bytes, 0, $bytes.Length)
            } catch {
                $response.StatusCode = 500
                $msg = [System.Text.Encoding]::UTF8.GetBytes("Internal Server Error")
                $response.OutputStream.Write($msg,0,$msg.Length)
            }
        } else {
            $response.StatusCode = 404
            $msg = [System.Text.Encoding]::UTF8.GetBytes("Not Found")
            $response.OutputStream.Write($msg,0,$msg.Length)
        }
        $response.OutputStream.Close()
    } catch {
        # Ignore loop errors to keep server running
    }
}

$listener.Stop()
$listener.Close()
