$ErrorActionPreference = 'Stop'
$root = [System.IO.Path]::GetFullPath($PSScriptRoot)
$listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, 8080)

try {
    $listener.Start()
}
catch {
    Write-Error "No se pudo iniciar la vista previa en http://127.0.0.1:8080. Comprueba si el puerto 8080 ya está ocupado."
    exit 1
}

$contentTypes = @{
    '.css' = 'text/css; charset=utf-8'
    '.docx' = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    '.html' = 'text/html; charset=utf-8'
    '.jpg' = 'image/jpeg'
    '.js' = 'text/javascript; charset=utf-8'
    '.md' = 'text/markdown; charset=utf-8'
    '.svg' = 'image/svg+xml'
    '.ttf' = 'font/ttf'
}

Write-Host 'Vista estática en http://127.0.0.1:8080'
Write-Host 'Solo es accesible desde este equipo. Presiona Ctrl+C para detenerla.'

try {
    while ($listener.Server.IsBound) {
        $client = $listener.AcceptTcpClient()
        try {
            $stream = $client.GetStream()
            $reader = [System.IO.StreamReader]::new(
                $stream,
                [System.Text.Encoding]::ASCII,
                $false,
                1024,
                $true
            )
            $requestLine = $reader.ReadLine()
            if ([string]::IsNullOrWhiteSpace($requestLine)) {
                continue
            }

            while ($true) {
                $headerLine = $reader.ReadLine()
                if ([string]::IsNullOrEmpty($headerLine)) {
                    break
                }
            }

            $requestParts = $requestLine.Split(' ', 3)
            $method = $requestParts[0]
            $requestPath = [System.Uri]::UnescapeDataString($requestParts[1].Split('?')[0]).TrimStart('/')
            if ([string]::IsNullOrWhiteSpace($requestPath)) {
                $requestPath = 'index.html'
            }

            $filePath = [System.IO.Path]::GetFullPath([System.IO.Path]::Combine($root, $requestPath))
            $insideRoot = $filePath.StartsWith(
                $root + [System.IO.Path]::DirectorySeparatorChar,
                [System.StringComparison]::OrdinalIgnoreCase
            )
            if (-not $insideRoot -or -not [System.IO.File]::Exists($filePath)) {
                $status = '404 Not Found'
                $contentType = 'text/plain; charset=utf-8'
                $body = [System.Text.Encoding]::UTF8.GetBytes('No encontrado')
            }
            else {
                $status = '200 OK'
                $extension = [System.IO.Path]::GetExtension($filePath).ToLowerInvariant()
                $contentType = $contentTypes[$extension]
                if (-not $contentType) {
                    $contentType = 'application/octet-stream'
                }
                $body = [System.IO.File]::ReadAllBytes($filePath)
            }

            $headers = [System.Text.Encoding]::ASCII.GetBytes(
                "HTTP/1.1 $status`r`n" +
                "Content-Type: $contentType`r`n" +
                "Content-Length: $($body.Length)`r`n" +
                "Cache-Control: no-store`r`n" +
                "X-Content-Type-Options: nosniff`r`n" +
                "Connection: close`r`n`r`n"
            )
            $stream.Write($headers, 0, $headers.Length)
            if ($method -ne 'HEAD') {
                $stream.Write($body, 0, $body.Length)
            }
            $stream.Flush()
        }
        catch [System.Management.Automation.MethodInvocationException] {
            $cause = $_.Exception.InnerException
            if ($cause -is [System.IO.IOException] -or $cause -is [System.Net.Sockets.SocketException]) {
                Write-Verbose "El navegador cerró la conexión antes de completar la respuesta: $($cause.Message)"
            }
            else {
                throw
            }
        }
        catch [System.IO.IOException] {
            Write-Verbose "El navegador cerró la conexión antes de completar la respuesta: $($_.Exception.Message)"
        }
        catch [System.Net.Sockets.SocketException] {
            Write-Warning "No se pudo completar una conexión de vista previa: $($_.Exception.Message)"
        }
        finally {
            $client.Close()
        }
    }
}
finally {
    $listener.Stop()
}
