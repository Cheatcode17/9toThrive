# Test offline order creation and optional marking-paid helper for local testing

$body = @{
  items = @(@{
    productId = 'test-prod-1'
    name = 'Test Widget'
    price = 5.0
    quantity = 1
  })
  total = 5.0
  contact = @{ name = 'Local Tester'; email = 'tester@example.com' }
} | ConvertTo-Json -Depth 5

$uri = 'http://localhost:3000/api/payments/offline'
Write-Host "Posting offline order to $uri"

try {
  $response = Invoke-RestMethod -Method Post -Uri $uri -Body $body -ContentType 'application/json'
  Write-Host "Order created. ExternalId: $($response.order.externalId)"
  Write-Host "Payment instructions:`n$($response.instructions | ConvertTo-Json -Depth 5)"
} catch {
  Write-Host "Failed to create order:" $_.Exception.Message
  exit 1
}

$mark = Read-Host "Do you want to mark this order paid now? (y/n)"
if ($mark -eq 'y') {
  $markUri = 'http://localhost:3000/api/payments/dev/mark-paid'
  $body2 = @{ externalId = $response.order.externalId } | ConvertTo-Json
  try {
    $resp2 = Invoke-RestMethod -Method Post -Uri $markUri -Body $body2 -ContentType 'application/json'
    Write-Host "Order marked paid: $($resp2.order.externalId) status=$($resp2.order.status)"
  } catch {
    Write-Host "Failed to mark paid:" $_.Exception.Message
    exit 1
  }
}

Write-Host "Done."