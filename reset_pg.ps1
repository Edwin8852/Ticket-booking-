$confPath = "C:\Program Files\PostgreSQL\18\data\pg_hba.conf"
$serviceName = "postgresql-x64-18"
$psqlPath = "C:\Program Files\PostgreSQL\18\bin\psql.exe"

Write-Host "Backing up pg_hba.conf..."
Copy-Item $confPath "$confPath.bak" -Force

Write-Host "Modifying pg_hba.conf to trust local connections..."
$content = Get-Content $confPath
$content = $content -replace 'host\s+all\s+all\s+127\.0\.0\.1/32\s+scram-sha-256', 'host    all             all             127.0.0.1/32            trust'
$content | Set-Content $confPath

Write-Host "Restarting PostgreSQL Service..."
Restart-Service -Name $serviceName -Force

Write-Host "Resetting postgres password..."
Start-Process -Wait -NoNewWindow -FilePath $psqlPath -ArgumentList "-U", "postgres", "-c", "`"ALTER USER postgres WITH PASSWORD 'postgres';`""

Write-Host "Restoring original pg_hba.conf..."
Move-Item "$confPath.bak" $confPath -Force

Write-Host "Restarting PostgreSQL Service again..."
Restart-Service -Name $serviceName -Force

Write-Host "Password successfully reset to 'postgres'."
