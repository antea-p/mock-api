He## Example curl commands

PowerShell-friendly and Bash variants are provided. Replace IDs and dates as needed.

### 1) List builds (with part info) between two datetimes

PowerShell:

```powershell
curl.exe -s "http://localhost:3001/api/builds/withParts?startTime_gte=2025-10-24T00:00:00Z&startTime_lte=2025-10-25T00:00:00Z&_sort=startTime&_order=asc" | ConvertFrom-Json | ConvertTo-Json -Depth 6
```

Bash:

```bash
curl -s "http://localhost:3001/api/builds/withParts?startTime_gte=2025-10-24T00:00:00Z&startTime_lte=2025-10-25T00:00:00Z&_sort=startTime&_order=asc" | jq
```

### 2) List builds (with part info) between two datetimes AND by status

PowerShell:

```powershell
curl.exe -s "http://localhost:3001/api/builds/withParts?startTime_gte=2025-10-24T00:00:00Z&startTime_lte=2025-10-25T00:00:00Z&status=NEW&_sort=startTime&_order=asc" | ConvertFrom-Json | ConvertTo-Json -Depth 6
```

Bash:

```bash
curl -s "http://localhost:3001/api/builds/withParts?startTime_gte=2025-10-24T00:00:00Z&startTime_lte=2025-10-25T00:00:00Z&status=NEW&_sort=startTime&_order=asc" | jq
```

### 3) Download a file given a part ID

Example uses part `8b1c8d5c-6c4b-4a2d-9cf9-3f06bcd9a9b1` and downloads the ORIGINAL STL.

PowerShell:

```powershell
$partId = '8b1c8d5c-6c4b-4a2d-9cf9-3f06bcd9a9b1'
New-Item -ItemType Directory -Force downloads | Out-Null
curl.exe -s -o .\downloads\${partId}_ORIGINAL.stl "http://localhost:3001/files/parts/$partId/ORIGINAL.stl"
Get-Item .\downloads\${partId}_ORIGINAL.stl | Select-Object Name,Length | Format-Table -AutoSize
```

Bash:

```bash
partId='8b1c8d5c-6c4b-4a2d-9cf9-3f06bcd9a9b1'
mkdir -p downloads
curl -s -o ./downloads/${partId}_ORIGINAL.stl "http://localhost:3001/files/parts/${partId}/ORIGINAL.stl"
ls -l ./downloads/${partId}_ORIGINAL.stl
```

### 4) Update the status of a build

Example: set `bld_003` to `FINISHED`.

PowerShell:

```powershell
curl.exe -s -X PATCH -H "Content-Type: application/json" -d "{\"status\":\"FINISHED\"}" http://localhost:3001/api/production_builds/bld_003 | ConvertFrom-Json | ConvertTo-Json -Depth 6
```

Bash:

```bash
curl -s -X PATCH -H 'Content-Type: application/json' -d '{"status":"FINISHED"}' http://localhost:3001/api/production_builds/bld_003 | jq
```

### 5) Upload a build slice given a build ID

Example: upload for `bld_001`.

PowerShell:

```powershell
New-Item -ItemType Directory -Force uploads | Out-Null
Set-Content -NoNewline -Path .\uploads\bld_001.pwmb -Value 'PWMB example payload'
curl.exe -s -F "file=@.\uploads\bld_001.pwmb" http://localhost:3001/api/production_builds/bld_001/slice | ConvertFrom-Json | ConvertTo-Json -Depth 6
```

Bash:

```bash
mkdir -p uploads
printf 'PWMB example payload' > ./uploads/bld_001.pwmb
curl -s -F "file=@./uploads/bld_001.pwmb" http://localhost:3001/api/production_builds/bld_001/slice | jq
```

### 6) Check if a build slice already exists (by build ID)

This fetches the build and looks at `slicePath`.

PowerShell:

```powershell
$build = curl.exe -s http://localhost:3001/api/production_builds/bld_001 | ConvertFrom-Json
if ($build.slicePath) { "Slice exists: $($build.slicePath)" } else { "Slice missing" }
```

Bash:

```bash
build=$(curl -s http://localhost:3001/api/production_builds/bld_001)
slice=$(echo "$build" | jq -r '.slicePath')
if [ "$slice" != "null" ] && [ -n "$slice" ]; then echo "Slice exists: $slice"; else echo "Slice missing"; fi
```


