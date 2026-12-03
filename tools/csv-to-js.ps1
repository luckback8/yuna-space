# 문제 CSV 파일(data 폴더)을 페이지가 읽는 JS 데이터 파일(js 폴더)로 바꿉니다.
# 직접 실행하지 말고, 과학 폴더의 "문제반영.bat"을 더블클릭하세요.

$root = Split-Path -Parent $PSScriptRoot
$utf8NoBom = New-Object Text.UTF8Encoding $false
$allOk = $true

# CSV 읽기: UTF-8(엑셀 "CSV UTF-8")과 일반 엑셀 CSV(한글 ANSI) 둘 다 읽음
function Read-CsvLines($path) {
  $bytes = [IO.File]::ReadAllBytes($path)
  $strict = New-Object Text.UTF8Encoding($false, $true)
  try { $text = $strict.GetString($bytes) }
  catch { $text = [Text.Encoding]::GetEncoding(949).GetString($bytes) }
  $text = $text.TrimStart([char]0xFEFF)
  return $text -split "\r?\n" | Where-Object { $_.Trim() -ne "" }
}

function Get-Answer($value) {
  $n = 0
  if ([int]::TryParse("$value".Trim(), [ref]$n) -and $n -ge 1 -and $n -le 4) { return $n }
  return 0
}

function Get-Options($r) {
  return @(@($r.o1, $r.o2, $r.o3, $r.o4) | ForEach-Object { "$_".Trim() })
}

function Write-Data($file, $varName, $json, $csvName) {
  $content = "// 자동으로 만들어진 파일입니다. 직접 고치지 말고 data/$csvName 을 고친 뒤 문제반영.bat 을 실행하세요.`r`nconst $varName = $json;`r`n"
  [IO.File]::WriteAllText((Join-Path $root "js\$file"), $content, $utf8NoBom)
}

# ---------- 1. 태양계 행성 문제 ----------
$planet = [ordered]@{}
$row = 1
$rows = Read-CsvLines (Join-Path $root "data\planet-quiz.csv") |
  ConvertFrom-Csv -Header id, name, q, o1, o2, o3, o4, answer, explain | Select-Object -Skip 1
foreach ($r in $rows) {
  $row++
  $a = Get-Answer $r.answer
  $opts = Get-Options $r
  if (-not "$($r.id)".Trim() -or -not "$($r.q)".Trim() -or $a -eq 0 -or ($opts | Where-Object { $_ -eq "" })) {
    Write-Host "  [!] planet-quiz.csv $row 번째 줄을 건너뜀: id, 문제, 보기 4개, 정답(1~4)을 확인하세요." -ForegroundColor Yellow
    $script:allOk = $false
    continue
  }
  $planet["$($r.id)".Trim()] = [ordered]@{ name = "$($r.name)".Trim(); q = "$($r.q)".Trim(); options = $opts; answer = $a - 1; explain = "$($r.explain)".Trim() }
}
Write-Data "planet-quiz-data.js" "planetQuiz" (ConvertTo-Json -InputObject $planet -Depth 5) "planet-quiz.csv"
Write-Host "  태양계 행성 문제 $($planet.Count)개 반영 -> js\planet-quiz-data.js"

# ---------- 2. 홈페이지 퀴즈 ----------
$homeList = New-Object System.Collections.ArrayList
$row = 1
$rows = Read-CsvLines (Join-Path $root "data\home-quiz.csv") |
  ConvertFrom-Csv -Header topic, q, o1, o2, o3, o4, answer, explain | Select-Object -Skip 1
foreach ($r in $rows) {
  $row++
  $a = Get-Answer $r.answer
  $opts = Get-Options $r
  if (-not "$($r.topic)".Trim() -or -not "$($r.q)".Trim() -or $a -eq 0 -or ($opts | Where-Object { $_ -eq "" })) {
    Write-Host "  [!] home-quiz.csv $row 번째 줄을 건너뜀: 주제, 문제, 보기 4개, 정답(1~4)을 확인하세요." -ForegroundColor Yellow
    $script:allOk = $false
    continue
  }
  [void]$homeList.Add([ordered]@{ topic = "$($r.topic)".Trim(); q = "$($r.q)".Trim(); options = $opts; answer = $a - 1; explain = "$($r.explain)".Trim() })
}
Write-Data "home-quiz-data.js" "homeQuiz" (ConvertTo-Json -InputObject @($homeList) -Depth 5) "home-quiz.csv"
Write-Host "  홈페이지 퀴즈 $($homeList.Count)개 반영 -> js\home-quiz-data.js"

Write-Host ""
if ($allOk) { Write-Host "완료! 크롬에서 F5를 눌러 새로고침하세요." -ForegroundColor Green }
else { Write-Host "완료했지만 건너뛴 줄이 있어요. 위의 [!] 표시를 확인하세요." -ForegroundColor Yellow }
