# Alpine Explorer - Supabase Edge Functions

## 📁 Functions 概览

### 1. `generate-climbing-advice`
处理所有文本生成相关的 AI 请求。

**支持的 Actions:**
- `climb-advice` - 生成登山建议
- `expedition-plan` - 生成探险计划
- `gear-recommendations` - 生成装备建议
- `mountain-search` - 搜索山峰信息（带 Google Search）
- `notification-summary` - 生成通知摘要
- `trending-insights` - 生成趋势洞察
- `profile-summary` - 生成用户资料摘要

### 2. `generate-star-climb`
处理图像验证和生成（登星照片功能）。

**支持的 Actions:**
- `validate` - 验证上传的图片
- `generate` - 生成登星照片

## 🚀 本地开发

### 前置要求
1. 安装 [Supabase CLI](https://supabase.com/docs/guides/cli)
   ```bash
   npm install -g supabase
   ```

2. 安装 [Deno](https://deno.land/)
   ```bash
   # Windows (PowerShell)
   irm https://deno.land/install.ps1 | iex
   
   # macOS/Linux
   curl -fsSL https://deno.land/install.sh | sh
   ```

### 启动本地开发环境

1. **启动 Supabase 本地服务**
   ```bash
   supabase start
   ```

2. **设置环境变量**
   创建 `supabase/.env` 文件：
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

3. **本地运行 Edge Function**
   ```bash
   # 运行 generate-climbing-advice
   supabase functions serve generate-climbing-advice --env-file supabase/.env
   
   # 运行 generate-star-climb
   supabase functions serve generate-star-climb --env-file supabase/.env
   ```

## 🧪 测试 Edge Functions

### 测试 generate-climbing-advice

#### 1. 获取登山建议
```bash
curl -i --location --request POST 'http://localhost:54321/functions/v1/generate-climbing-advice' \
  --header 'Authorization: Bearer YOUR_ANON_KEY' \
  --header 'Content-Type: application/json' \
  --data '{
    "action": "climb-advice",
    "mountain": "珠穆朗玛峰"
  }'
```

#### 2. 生成探险计划
```bash
curl -i --location --request POST 'http://localhost:54321/functions/v1/generate-climbing-advice' \
  --header 'Authorization: Bearer YOUR_ANON_KEY' \
  --header 'Content-Type: application/json' \
  --data '{
    "action": "expedition-plan",
    "mountain": "K2"
  }'
```

#### 3. 获取装备建议
```bash
curl -i --location --request POST 'http://localhost:54321/functions/v1/generate-climbing-advice' \
  --header 'Authorization: Bearer YOUR_ANON_KEY' \
  --header 'Content-Type: application/json' \
  --data '{
    "action": "gear-recommendations",
    "objective": "攀登8000米级雪山"
  }'
```

#### 4. 搜索山峰信息
```bash
curl -i --location --request POST 'http://localhost:54321/functions/v1/generate-climbing-advice' \
  --header 'Authorization: Bearer YOUR_ANON_KEY' \
  --header 'Content-Type: application/json' \
  --data '{
    "action": "mountain-search",
    "prompt": "梅里雪山"
  }'
```

#### 5. 获取通知摘要
```bash
curl -i --location --request POST 'http://localhost:54321/functions/v1/generate-climbing-advice' \
  --header 'Authorization: Bearer YOUR_ANON_KEY' \
  --header 'Content-Type: application/json' \
  --data '{
    "action": "notification-summary"
  }'
```

#### 6. 获取趋势洞察
```bash
curl -i --location --request POST 'http://localhost:54321/functions/v1/generate-climbing-advice' \
  --header 'Authorization: Bearer YOUR_ANON_KEY' \
  --header 'Content-Type: application/json' \
  --data '{
    "action": "trending-insights"
  }'
```

#### 7. 生成用户资料摘要
```bash
curl -i --location --request POST 'http://localhost:54321/functions/v1/generate-climbing-advice' \
  --header 'Authorization: Bearer YOUR_ANON_KEY' \
  --header 'Content-Type: application/json' \
  --data '{
    "action": "profile-summary",
    "stats": {
      "climbs": 15,
      "followers": 230
    }
  }'
```

### 测试 generate-star-climb

#### 1. 验证图片
```bash
curl -i --location --request POST 'http://localhost:54321/functions/v1/generate-star-climb' \
  --header 'Authorization: Bearer YOUR_ANON_KEY' \
  --header 'Content-Type: application/json' \
  --data '{
    "action": "validate",
    "base64Image": "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
    "prompt": "在珠峰大本营的自拍"
  }'
```

#### 2. 生成登星照片
```bash
curl -i --location --request POST 'http://localhost:54321/functions/v1/generate-star-climb' \
  --header 'Authorization: Bearer YOUR_ANON_KEY' \
  --header 'Content-Type: application/json' \
  --data '{
    "action": "generate",
    "base64Image": "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
    "prompt": "站在珠穆朗玛峰顶，背景是壮丽的喜马拉雅山脉"
  }'
```

## 📦 部署到 Supabase

### 1. 登录 Supabase CLI
```bash
supabase login
```

### 2. 关联项目
```bash
supabase link --project-ref your-project-ref
```

### 3. 设置生产环境变量
```bash
supabase secrets set GEMINI_API_KEY=your_production_gemini_api_key
```

### 4. 部署 Edge Functions
```bash
# 部署所有 functions
supabase functions deploy

# 或单独部署
supabase functions deploy generate-climbing-advice
supabase functions deploy generate-star-climb
```

### 5. 验证部署
```bash
# 查看已部署的 functions
supabase functions list

# 查看 function 日志
supabase functions logs generate-climbing-advice
```

## 🔒 安全配置

### 环境变量
在 Supabase Dashboard 中设置：
1. 进入 **Project Settings > Edge Functions**
2. 添加环境变量：
   - `GEMINI_API_KEY` - 你的 Gemini API Key

### CORS 配置
Edge Functions 已配置允许跨域请求：
```typescript
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};
```

生产环境建议限制 Origin：
```typescript
const corsHeaders = {
  'Access-Control-Allow-Origin': 'https://your-domain.com',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};
```

## 🐛 调试

### 查看日志
```bash
# 实时查看日志
supabase functions logs generate-climbing-advice --follow

# 查看最近的错误
supabase functions logs generate-climbing-advice --level error
```

### 常见问题

**1. GEMINI_API_KEY 未设置**
```
Error: GEMINI_API_KEY 环境变量未设置
```
解决方案：确保在本地 `.env` 文件或生产环境的 Secrets 中设置了 API Key。

**2. CORS 错误**
```
Access to fetch at '...' from origin '...' has been blocked by CORS policy
```
解决方案：检查 `corsHeaders` 配置，确保包含正确的 Origin。

**3. 超时错误**
```
Function execution timed out
```
解决方案：Gemini API 调用可能需要较长时间，考虑优化 prompt 或增加超时时间。

## 📚 相关文档

- [Supabase Edge Functions](https://supabase.com/docs/guides/functions)
- [Deno Deploy](https://deno.com/deploy/docs)
- [Google Gemini API](https://ai.google.dev/docs)
