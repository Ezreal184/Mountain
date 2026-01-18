# Alpine Explorer - 测试环境自动设置脚本 (PowerShell)
# 用于 Windows 环境快速设置测试基础设施

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Alpine Explorer - 测试环境设置" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# 步骤 1: 安装测试依赖
Write-Host "📦 步骤 1: 安装测试依赖..." -ForegroundColor Yellow
npm install -D vitest @vitest/ui jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event happy-dom

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ 依赖安装成功`n" -ForegroundColor Green
} else {
    Write-Host "❌ 依赖安装失败`n" -ForegroundColor Red
    exit 1
}

# 步骤 2: 验证配置文件
Write-Host "🔍 步骤 2: 验证配置文件..." -ForegroundColor Yellow

$configFiles = @(
    "vitest.config.ts",
    "src/test/setup.ts",
    "src/test/mocks/supabase.ts",
    "src/test/utils/test-utils.tsx"
)

$allFilesExist = $true
foreach ($file in $configFiles) {
    if (Test-Path $file) {
        Write-Host "  ✓ $file" -ForegroundColor Green
    } else {
        Write-Host "  ✗ $file (缺失)" -ForegroundColor Red
        $allFilesExist = $false
    }
}

if (-not $allFilesExist) {
    Write-Host "`n❌ 部分配置文件缺失，请检查文件结构`n" -ForegroundColor Red
    exit 1
}

Write-Host "✅ 所有配置文件就绪`n" -ForegroundColor Green

# 步骤 3: 运行测试
Write-Host "🧪 步骤 3: 运行测试..." -ForegroundColor Yellow
npm run test:run

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n✅ 所有测试通过！`n" -ForegroundColor Green
} else {
    Write-Host "`n⚠️  部分测试失败，请查看上方输出`n" -ForegroundColor Yellow
}

# 步骤 4: 生成覆盖率报告
Write-Host "📊 步骤 4: 生成覆盖率报告..." -ForegroundColor Yellow
npm run test:coverage

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n✅ 覆盖率报告已生成`n" -ForegroundColor Green
    Write-Host "📁 查看报告: coverage/index.html`n" -ForegroundColor Cyan
} else {
    Write-Host "`n⚠️  覆盖率报告生成失败`n" -ForegroundColor Yellow
}

# 完成
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "🎉 测试环境设置完成！" -ForegroundColor Green
Write-Host "========================================`n" -ForegroundColor Cyan

Write-Host "可用的测试命令:" -ForegroundColor Yellow
Write-Host "  npm test           - Watch 模式" -ForegroundColor White
Write-Host "  npm run test:ui    - UI 界面" -ForegroundColor White
Write-Host "  npm run test:run   - 单次运行" -ForegroundColor White
Write-Host "  npm run test:coverage - 覆盖率报告`n" -ForegroundColor White

Write-Host "📚 查看完整文档: TESTING_GUIDE.md`n" -ForegroundColor Cyan
