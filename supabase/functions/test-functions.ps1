# Alpine Explorer - Edge Functions 测试脚本 (PowerShell)
# 用于在 Windows 环境下测试 Supabase Edge Functions

# 配置
$SUPABASE_URL = "http://localhost:54321"
$ANON_KEY = "your_anon_key_here"  # 从 supabase start 输出中获取

# 颜色输出函数
function Write-Success {
    param($Message)
    Write-Host $Message -ForegroundColor Green
}

function Write-Info {
    param($Message)
    Write-Host $Message -ForegroundColor Cyan
}

function Write-Error {
    param($Message)
    Write-Host $Message -ForegroundColor Red
}

# 测试函数
function Test-EdgeFunction {
    param(
        [string]$FunctionName,
        [string]$TestName,
        [hashtable]$Body
    )
    
    Write-Info "`n=== 测试: $TestName ==="
    
    $url = "$SUPABASE_URL/functions/v1/$FunctionName"
    $headers = @{
        "Authorization" = "Bearer $ANON_KEY"
        "Content-Type" = "application/json"
    }
    
    $jsonBody = $Body | ConvertTo-Json -Depth 10
    
    try {
        $response = Invoke-RestMethod -Uri $url -Method Post -Headers $headers -Body $jsonBody
        
        if ($response.success) {
            Write-Success "✓ 成功"
            Write-Host "响应数据:" -ForegroundColor Yellow
            $response.data | ConvertTo-Json -Depth 10 | Write-Host
        } else {
            Write-Error "✗ 失败: $($response.error)"
        }
    } catch {
        Write-Error "✗ 请求失败: $($_.Exception.Message)"
    }
}

# =============================================
# 测试 generate-climbing-advice
# =============================================

Write-Info "`n========================================="
Write-Info "测试 generate-climbing-advice Function"
Write-Info "=========================================`n"

# 1. 登山建议
Test-EdgeFunction -FunctionName "generate-climbing-advice" -TestName "获取登山建议" -Body @{
    action = "climb-advice"
    mountain = "珠穆朗玛峰"
}

# 2. 探险计划
Test-EdgeFunction -FunctionName "generate-climbing-advice" -TestName "生成探险计划" -Body @{
    action = "expedition-plan"
    mountain = "K2"
}

# 3. 装备建议
Test-EdgeFunction -FunctionName "generate-climbing-advice" -TestName "获取装备建议" -Body @{
    action = "gear-recommendations"
    objective = "攀登8000米级雪山"
}

# 4. 山峰搜索
Test-EdgeFunction -FunctionName "generate-climbing-advice" -TestName "搜索山峰信息" -Body @{
    action = "mountain-search"
    prompt = "梅里雪山"
}

# 5. 通知摘要
Test-EdgeFunction -FunctionName "generate-climbing-advice" -TestName "获取通知摘要" -Body @{
    action = "notification-summary"
}

# 6. 趋势洞察
Test-EdgeFunction -FunctionName "generate-climbing-advice" -TestName "获取趋势洞察" -Body @{
    action = "trending-insights"
}

# 7. 用户资料摘要
Test-EdgeFunction -FunctionName "generate-climbing-advice" -TestName "生成用户资料摘要" -Body @{
    action = "profile-summary"
    stats = @{
        climbs = 15
        followers = 230
    }
}

# =============================================
# 测试 generate-star-climb
# =============================================

Write-Info "`n========================================="
Write-Info "测试 generate-star-climb Function"
Write-Info "=========================================`n"

# 示例 base64 图片（1x1 像素的透明 PNG）
$sampleBase64 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="

# 1. 验证图片
Test-EdgeFunction -FunctionName "generate-star-climb" -TestName "验证图片" -Body @{
    action = "validate"
    base64Image = $sampleBase64
    prompt = "在珠峰大本营的自拍"
}

Write-Info "`n========================================="
Write-Info "所有测试完成！"
Write-Info "=========================================`n"

Write-Host @"

使用说明：
1. 确保 Supabase 本地服务正在运行: supabase start
2. 从 supabase start 输出中获取 anon key
3. 更新脚本顶部的 `$ANON_KEY 变量
4. 运行脚本: .\test-functions.ps1

注意：
- 图片生成测试需要真实的图片 base64 数据
- 确保 GEMINI_API_KEY 环境变量已设置
"@ -ForegroundColor Yellow
