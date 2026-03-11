Write-Host "=== TESTING CANDIDATE SUMMARY SERVICE ===" -ForegroundColor Green

$candidateId = "candidate-123"
$workspaceId = "workspace-1"
$baseUrl = "http://localhost:3000"

Write-Host "`n1. Uploading test document..." -ForegroundColor Yellow
$uploadResponse = Invoke-RestMethod -Uri "$baseUrl/candidates/$candidateId/documents" `
  -Method Post `
  -Headers @{"x-workspace-id" = $workspaceId} `
  -Form @{
    file = Get-Item -Path "C:\Windows\win.ini"
    documentType = "resume"
  }

$documentId = $uploadResponse.id
Write-Host "✅ Document uploaded with ID: $documentId" -ForegroundColor Green

Write-Host "`n2. Uploading second document..." -ForegroundColor Yellow
$uploadResponse2 = Invoke-RestMethod -Uri "$baseUrl/candidates/$candidateId/documents" `
  -Method Post `
  -Headers @{"x-workspace-id" = $workspaceId} `
  -Form @{
    file = Get-Item -Path "C:\Windows\system.ini"
    documentType = "cover_letter"
  }

$documentId2 = $uploadResponse2.id
Write-Host "✅ Second document uploaded with ID: $documentId2" -ForegroundColor Green

Write-Host "`n3. Listing all documents..." -ForegroundColor Yellow
$documents = Invoke-RestMethod -Uri "$baseUrl/candidates/$candidateId/documents" `
  -Method Get `
  -Headers @{"x-workspace-id" = $workspaceId}

Write-Host "✅ Found $($documents.Count) documents:" -ForegroundColor Green
$documents | ForEach-Object { Write-Host "   - $($_.fileName) ($($_.documentType))" }

Write-Host "`n4. Requesting summary generation..." -ForegroundColor Yellow
$summaryRequest = @{
  documentIds = @($documentId, $documentId2)
} | ConvertTo-Json

$summaryResponse = Invoke-RestMethod -Uri "$baseUrl/candidates/$candidateId/summaries/generate" `
  -Method Post `
  -Headers @{
    "x-workspace-id" = $workspaceId
    "Content-Type" = "application/json"
  } `
  -Body $summaryRequest

$summaryId = $summaryResponse.id
Write-Host "✅ Summary queued with ID: $summaryId" -ForegroundColor Green
Write-Host "   Status: $($summaryResponse.status)"

Write-Host "`n5. Waiting 10 seconds for processing..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

Write-Host "`n6. Checking summary status..." -ForegroundColor Yellow
$summary = Invoke-RestMethod -Uri "$baseUrl/candidates/$candidateId/summaries/$summaryId" `
  -Method Get `
  -Headers @{"x-workspace-id" = $workspaceId}

Write-Host "✅ Summary status: $($summary.status)" -ForegroundColor Green
if ($summary.content) {
    Write-Host "   Content: $($summary.content)"
}

Write-Host "`n7. Listing all summaries..." -ForegroundColor Yellow
$summaries = Invoke-RestMethod -Uri "$baseUrl/candidates/$candidateId/summaries" `
  -Method Get `
  -Headers @{"x-workspace-id" = $workspaceId}

Write-Host "✅ Found $($summaries.Count) summaries:" -ForegroundColor Green
$summaries | ForEach-Object { Write-Host "   - $($_.id) ($($_.status))" }

Write-Host "`n8. Testing workspace isolation (should fail)..." -ForegroundColor Yellow
try {
    $wrongWorkspace = Invoke-RestMethod -Uri "$baseUrl/candidates/$candidateId/summaries" `
      -Method Get `
      -Headers @{"x-workspace-id" = "wrong-workspace"}
    Write-Host "❌ Should have failed but didn't!" -ForegroundColor Red
} catch {
    Write-Host "✅ Correctly blocked access from wrong workspace" -ForegroundColor Green
}

Write-Host "`n=== ALL TESTS COMPLETED ===" -ForegroundColor Green