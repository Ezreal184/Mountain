# Alpine Explorer - Supabase 快速开始指南

## 🎯 目标
将 Google Gemini AI 调用从前端迁移到 Supabase Edge Functions，确保 API Key 安全。

## 📋 前置要求

### 1. 安装工具
```powershell
# 安装 Supabase CLI
npm install -g supabase

# 安装 Deno (Edge Functions 运行环境)
# 访问 https://deno.land/ 下载安装
irm https://deno.land/install.ps1 | iex
```

### 2. 获取 API Keys
- **Supabase**: 在 [Supabase Dashboard](https://app.supabase.com/) 创建项目
- **Gemini**: 在 [Google AI Studio](https://makersuite.google.com/app/apikey) 获取 API Key

## 🚀 本地开发设置

### 步骤 1: 初始化 Supabase 项目
```powershell
# 在项目根目录
supabase init
```

### 步骤 2: 启动本地 Supabase
```powershell
supabase start
```

**重要**: 保存输出中的以下信息：
- `API URL`: http://localhost:54321
- `anon key`: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
- `service_role key`: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

### 步骤 3: 执行数据库 Schema
```powershell
# 方法 1: 使用 Supabase CLI
supabase db reset

# 方法 2: 在 Supabase Studio 中执行
# 1. 打开 http://localhost:54323
# 2. 进入 SQL Editor
# 3. 复制 supabase/schema.sql 内容并执行
```

### 步骤 4: 配置环境变量

#### 前端环境变量 (.env.local)
```env
VITE_SUPABASE_URL=http://localhost:54321
VITE_SUPABASE_ANON_KEY=your_anon_key_from_step_2
```

#### Edge Functions 环境变量 (supabase/.env)
```env
GEMINI_API_KEY=your_gemini_api_key
```

### 步骤 5: 启动 Edge Functions
```powershell
# 在新的终端窗口
cd supabase/functions

# 启动 generate-climbing-advice
supabase functions serve generate-climbing-advice --env-file ../.env

# 在另一个终端启动 generate-star-climb
supabase functions serve generate-star-climb --env-file ../.env
```

### 步骤 6: 测试 Edge Functions
```powershell
# 使用 PowerShell 测试脚本
cd supabase/functions

# 1. 编辑 test-functions.ps1，更新 $ANON_KEY
# 2. 运行测试
.\test-functions.ps1
```

### 步骤 7: 启动前端开发服务器
```powershell
# 在项目根目录
npm install
npm run dev
```

## 🌐 部署到生产环境

### 步骤 1: 登录 Supabase CLI
```powershell
supabase login
```

### 步骤 2: 关联项目
```powershell
supabase link --project-ref your-project-ref
```

### 步骤 3: 部署数据库 Schema
```powershell
supabase db push
```

### 步骤 4: 设置生产环境变量
```powershell
supabase secrets set GEMINI_API_KEY=your_production_gemini_api_key
```

### 步骤 5: 部署 Edge Functions
```powershell
supabase functions deploy generate-climbing-advice
supabase functions deploy generate-star-climb
```

### 步骤 6: 更新前端环境变量
更新生产环境的 `.env.production`:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_production_anon_key
```

### 步骤 7: 构建并部署前端
```powershell
npm run build
# 将 dist 目录部署到你的托管服务（Vercel, Netlify, etc.）
```

## 🧪 验证部署

### 1. 测试数据库连接
```sql
-- 在 Supabase Dashboard > SQL Editor
SELECT * FROM profiles LIMIT 5;
```

### 2. 测试 Edge Functions
```powershell
# 使用生产 URL
curl -i --location --request POST 'https://your-project.supabase.co/functions/v1/generate-climbing-advice' \
  --header 'Authorization: Bearer YOUR_ANON_KEY' \
  --header 'Content-Type: application/json' \
  --data '{
    "action": "climb-advice",
    "mountain": "珠穆朗玛峰"
  }'
```

### 3. 测试前端集成
1. 访问你的前端应用
2. 尝试注册/登录
3. 测试 AI 功能（登山建议、探险计划等）

## 🔍 故障排查

### 问题 1: Edge Function 返回 401 错误
**原因**: Authorization header 缺失或无效

**解决方案**:
```typescript
// 确保前端调用时包含正确的 header
const { data, error } = await supabase.functions.invoke('function-name', {
  body: { /* your data */ }
});
```

### 问题 2: GEMINI_API_KEY 未设置
**原因**: 环境变量未正确配置

**解决方案**:
```powershell
# 本地开发
# 确保 supabase/.env 文件存在且包含 GEMINI_API_KEY

# 生产环境
supabase secrets set GEMINI_API_KEY=your_key
supabase secrets list  # 验证
```

### 问题 3: CORS 错误
**原因**: 跨域请求被阻止

**解决方案**:
1. 检查 Edge Function 中的 `corsHeaders` 配置
2. 确保处理了 OPTIONS 预检请求
3. 生产环境中更新 `Access-Control-Allow-Origin`

### 问题 4: 数据库连接失败
**原因**: RLS 策略阻止访问

**解决方案**:
```sql
-- 检查 RLS 策略
SELECT * FROM pg_policies WHERE tablename = 'profiles';

-- 临时禁用 RLS 进行测试（仅开发环境）
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;
```

## 📚 下一步

1. ✅ 完成本地开发设置
2. ✅ 测试所有 Edge Functions
3. ✅ 部署到生产环境
4. ⏭️ 添加用户认证流程
5. ⏭️ 实现社区功能（帖子、评论、点赞）
6. ⏭️ 添加文件上传（Supabase Storage）

## 🆘 获取帮助

- [Supabase 文档](https://supabase.com/docs)
- [Supabase Discord](https://discord.supabase.com/)
- [Google Gemini API 文档](https://ai.google.dev/docs)
- [项目 GitHub Issues](https://github.com/your-repo/issues)
