# 🚀 人工执行清单 (Human Execution Checklist)

> **重要提示**: 本清单列出了 AI 无法代替的手动操作步骤。请按顺序逐项完成，并在完成后勾选 ✓

---

## 📋 目录
1. [Supabase Dashboard 操作](#1-supabase-dashboard-网页控制台操作)
2. [Local Terminal & CLI 操作](#2-local-terminal--cli-本地终端操作)
3. [File System & Environment 配置](#3-file-system--environment-文件与环境配置)
4. [验证与测试](#4-验证与测试)

---

## 1. Supabase Dashboard (网页控制台操作)

### 1.1 创建 Supabase 项目

- [ ] 访问 [https://supabase.com/dashboard](https://supabase.com/dashboard)
- [ ] 点击 "New Project" 创建新项目
- [ ] 填写项目信息：
  - Project Name: `alpine-explorer` (或你喜欢的名称)
  - Database Password: **⚠️ 请妥善保存此密码，后续无法找回**
  - Region: 选择离你最近的区域（如 `Northeast Asia (Tokyo)`）
- [ ] 等待项目初始化完成（约 2-3 分钟）

### 1.2 获取项目凭证

**⚠️ 敏感信息 - 请勿泄露**

- [ ] 在项目 Dashboard 左侧菜单，点击 **"Project Settings"** (齿轮图标)
- [ ] 点击 **"API"** 标签页
- [ ] 复制以下信息（稍后需要填入 `.env.local`）：
  - **Project URL**: `https://xxxxxxxxxxxxx.supabase.co`
  - **anon public key**: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` (很长的字符串)
  - **service_role key**: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` (仅用于服务端，不要暴露在前端)

### 1.3 配置数据库 Schema

- [ ] 在左侧菜单点击 **"SQL Editor"**
- [ ] 点击 **"New Query"** 创建新查询
- [ ] 将 AI 提供的 `supabase/schema.sql` 文件内容粘贴进去
- [ ] 点击 **"Run"** 按钮执行 SQL
- [ ] 确认右下角显示 "Success. No rows returned" 或类似成功消息
- [ ] 验证表是否创建成功：
  - 点击左侧 **"Table Editor"**
  - 应该能看到 `profiles`, `posts`, `equipment` 等表

### 1.4 配置 Edge Functions Secrets

**⚠️ 关键步骤 - Edge Functions 需要这些环境变量才能运行**

- [ ] 在左侧菜单点击 **"Edge Functions"**
- [ ] 点击顶部的 **"Manage secrets"** 或 **"Secrets"** 标签
- [ ] 添加以下 Secret（点击 "Add new secret"）：

#### Secret 1: GEMINI_API_KEY
```
Name: GEMINI_API_KEY
Value: <你的 Google AI Studio API Key>
```
**如何获取 Gemini API Key:**
- 访问 [https://aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)
- 点击 "Create API Key"
- 复制生成的 Key（格式类似 `AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX`）

#### Secret 2: SUPABASE_SERVICE_ROLE_KEY (可选，用于 Edge Function 内部调用)
```
Name: SUPABASE_SERVICE_ROLE_KEY
Value: <你在步骤 1.2 复制的 service_role key>
```

- [ ] 点击 **"Save"** 保存所有 Secrets
- [ ] **⚠️ 重要**: Secrets 保存后，Edge Functions 需要重新部署才能生效

### 1.5 启用必要的扩展（如果需要）

- [ ] 在左侧菜单点击 **"Database"** → **"Extensions"**
- [ ] 搜索并启用以下扩展（如果 schema.sql 中使用了）：
  - `uuid-ossp` (用于生成 UUID)
  - `pgcrypto` (用于加密功能)
- [ ] 点击每个扩展右侧的 **"Enable"** 按钮

---

## 2. Local Terminal & CLI (本地终端操作)

### 2.1 安装全局工具

#### 安装 Supabase CLI

**Windows (PowerShell):**
```powershell
- [ ] scoop install supabase
```
或使用 npm:
```powershell
- [ ] npm install -g supabase
```

**macOS/Linux:**
```bash
- [ ] brew install supabase/tap/supabase
```
或使用 npm:
```bash
- [ ] npm install -g supabase
```

#### 验证安装
```powershell
- [ ] supabase --version
```
应该显示版本号，如 `1.123.4`

### 2.2 登录 Supabase CLI

```powershell
- [ ] supabase login
```
- 会自动打开浏览器，要求你授权
- 授权成功后，终端会显示 "Logged in successfully"

### 2.3 初始化本地 Supabase 项目

**⚠️ 注意**: 如果你的项目已经有 `supabase/` 文件夹，跳过 `init` 步骤，直接执行 `link`

```powershell
# 在项目根目录执行
- [ ] cd <你的项目路径>

# 如果还没有 supabase 文件夹，执行初始化
- [ ] supabase init
```

### 2.4 链接到远程 Supabase 项目

```powershell
- [ ] supabase link --project-ref <你的项目 ID>
```

**如何获取项目 ID:**
- 在 Supabase Dashboard 的 Project Settings → General
- 找到 "Reference ID"（格式类似 `abcdefghijklmnop`）
- 或者从 Project URL 中提取：`https://abcdefghijklmnop.supabase.co`

执行后会要求输入数据库密码（步骤 1.1 中设置的密码）

### 2.5 部署 Edge Functions

**部署所有 Edge Functions:**
```powershell
- [ ] supabase functions deploy
```

**或者单独部署某个 Function:**
```powershell
- [ ] supabase functions deploy generate-climbing-advice
- [ ] supabase functions deploy generate-star-climb
```

**⚠️ 重要**: 
- 部署成功后，终端会显示 Function URL
- 记录这些 URL（虽然前端会自动使用 Supabase 客户端调用）
- 如果修改了 Secrets（步骤 1.4），必须重新部署 Functions

### 2.6 启动本地开发环境（可选）

**如果你想在本地测试 Edge Functions:**

```powershell
# 启动本地 Supabase 服务（包括数据库和 Edge Functions）
- [ ] supabase start
```

这会启动：
- 本地 PostgreSQL 数据库
- 本地 Edge Functions 运行时
- 本地 Supabase Studio (http://localhost:54323)

**停止本地服务:**
```powershell
- [ ] supabase stop
```

### 2.7 安装项目依赖

```powershell
# 在项目根目录
- [ ] npm install
```

---

## 3. File System & Environment (文件与环境配置)

### 3.1 创建环境变量文件

#### 创建 `.env.local` 文件

- [ ] 在项目根目录创建 `.env.local` 文件
- [ ] 填入以下内容（替换 `<PLACEHOLDER>` 为实际值）：

```env
# Supabase 配置
VITE_SUPABASE_URL=<步骤 1.2 中复制的 Project URL>
VITE_SUPABASE_ANON_KEY=<步骤 1.2 中复制的 anon public key>

# Google Gemini API Key (仅用于本地测试，生产环境使用 Edge Function Secrets)
VITE_GEMINI_API_KEY=<你的 Gemini API Key>
```

**示例:**
```env
VITE_SUPABASE_URL=https://abcdefghijklmnop.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprbG1ub3AiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTYyMzg3MjQwMCwiZXhwIjoxOTM5NDQ4NDAwfQ.xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
VITE_GEMINI_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
```

**⚠️ 安全提示:**
- [ ] 确认 `.env.local` 已添加到 `.gitignore`
- [ ] 不要将 `.env.local` 提交到 Git 仓库

### 3.2 验证 `.gitignore` 配置

- [ ] 打开 `.gitignore` 文件
- [ ] 确认包含以下内容：

```gitignore
# 环境变量
.env
.env.local
.env.*.local

# Supabase
.supabase/
```

### 3.3 创建 Edge Function 环境变量文件（本地测试用）

**如果你要在本地测试 Edge Functions:**

- [ ] 创建 `supabase/.env` 文件
- [ ] 填入以下内容：

```env
GEMINI_API_KEY=<你的 Gemini API Key>
SUPABASE_SERVICE_ROLE_KEY=<你的 service_role key>
```

**⚠️ 注意**: 这个文件仅用于本地测试，生产环境使用 Dashboard 中配置的 Secrets

### 3.4 验证文件结构

- [ ] 确认以下文件/文件夹存在：

```
项目根目录/
├── .env.local                          ✓ (你刚创建的)
├── .gitignore                          ✓ (应该已存在)
├── supabase/
│   ├── config.toml                     ✓ (supabase init 自动生成)
│   ├── schema.sql                      ✓ (AI 提供的)
│   ├── functions/
│   │   ├── generate-climbing-advice/
│   │   │   └── index.ts                ✓ (AI 提供的)
│   │   └── generate-star-climb/
│   │       └── index.ts                ✓ (AI 提供的)
│   └── .env                            ✓ (可选，本地测试用)
├── src/
│   ├── lib/
│   │   └── supabase.ts                 ✓ (AI 提供的)
│   ├── hooks/
│   │   └── useAIAdvisor.ts             ✓ (AI 提供的)
│   └── components/
│       └── AIPlanner.tsx               ✓ (AI 提供的)
└── package.json                        ✓ (已更新依赖)
```

---

## 4. 验证与测试

### 4.1 验证 Supabase 连接

```powershell
- [ ] npm run dev
```

- [ ] 打开浏览器访问 `http://localhost:5173` (或你的开发端口)
- [ ] 打开浏览器开发者工具 (F12) → Console
- [ ] 检查是否有 Supabase 连接错误
- [ ] 如果看到 "Missing Supabase environment variables" 错误，检查 `.env.local` 配置

### 4.2 测试 Edge Function

**方法 1: 使用 Supabase Dashboard**

- [ ] 在 Dashboard 左侧菜单点击 **"Edge Functions"**
- [ ] 点击 `generate-climbing-advice` Function
- [ ] 点击 **"Invoke"** 标签
- [ ] 在 Request Body 中输入测试数据：
```json
{
  "action": "climb-advice",
  "mountain": "K2"
}
```
- [ ] 点击 **"Run"** 按钮
- [ ] 检查 Response 是否返回 AI 生成的建议

**方法 2: 使用前端界面**

- [ ] 在浏览器中打开你的应用
- [ ] 导航到 AI Planner 页面
- [ ] 输入 "K2" 并点击提交
- [ ] 检查是否显示 AI 响应
- [ ] 打开 Network 标签，检查是否成功调用了 Edge Function

### 4.3 测试数据库操作

- [ ] 在 Supabase Dashboard → Table Editor
- [ ] 手动插入一条测试数据到 `profiles` 表
- [ ] 在前端应用中验证是否能读取该数据

### 4.4 运行自动化测试

```powershell
- [ ] npm run test
```

- [ ] 确认所有测试通过
- [ ] 特别关注 `AIPlanner.test.tsx` 的测试结果

---

## 🎯 完成检查

### 必须完成的步骤（核心功能）

- [ ] ✅ Supabase 项目已创建
- [ ] ✅ 数据库 Schema 已执行
- [ ] ✅ Edge Functions Secrets 已配置（特别是 `GEMINI_API_KEY`）
- [ ] ✅ Supabase CLI 已安装并登录
- [ ] ✅ 项目已链接到远程 Supabase
- [ ] ✅ Edge Functions 已部署
- [ ] ✅ `.env.local` 文件已创建并填入正确的值
- [ ] ✅ 前端应用可以成功调用 Edge Function

### 可选步骤（增强开发体验）

- [ ] 本地 Supabase 环境已启动（用于离线开发）
- [ ] 自动化测试已通过
- [ ] 数据库扩展已启用

---

## 🚨 常见问题排查

### 问题 1: Edge Function 返回 500 错误

**可能原因:**
- Secrets 未配置或配置错误
- Edge Function 代码有语法错误
- Gemini API Key 无效

**解决方法:**
- [ ] 检查 Dashboard → Edge Functions → Secrets 中的 `GEMINI_API_KEY` 是否正确
- [ ] 重新部署 Edge Function: `supabase functions deploy generate-climbing-advice`
- [ ] 查看 Edge Function 日志: Dashboard → Edge Functions → Logs

### 问题 2: 前端无法连接 Supabase

**可能原因:**
- `.env.local` 文件未创建或路径错误
- 环境变量名称拼写错误（必须是 `VITE_` 前缀）
- 开发服务器未重启

**解决方法:**
- [ ] 确认 `.env.local` 在项目根目录
- [ ] 确认变量名是 `VITE_SUPABASE_URL` 和 `VITE_SUPABASE_ANON_KEY`
- [ ] 重启开发服务器: `Ctrl+C` 然后 `npm run dev`

### 问题 3: Supabase CLI 命令失败

**可能原因:**
- 未登录 Supabase CLI
- 项目未链接
- 网络连接问题

**解决方法:**
- [ ] 重新登录: `supabase login`
- [ ] 重新链接项目: `supabase link --project-ref <你的项目ID>`
- [ ] 检查网络连接

### 问题 4: 数据库 Schema 执行失败

**可能原因:**
- SQL 语法错误
- 表已存在（重复执行）
- 权限不足

**解决方法:**
- [ ] 检查 SQL Editor 中的错误消息
- [ ] 如果表已存在，先删除表或修改 SQL 使用 `CREATE TABLE IF NOT EXISTS`
- [ ] 确认你使用的是项目 Owner 账号

---

## 📞 需要帮助？

如果遇到问题，请提供以下信息：

1. 你卡在哪个步骤？（步骤编号）
2. 错误消息的完整内容
3. 你已经尝试过的解决方法
4. 相关的截图（如果有）

---

## ✅ 完成标志

当你完成所有必须步骤后，应该能够：

- ✅ 在浏览器中打开应用
- ✅ 在 AI Planner 页面输入山峰名称
- ✅ 点击提交后看到 AI 生成的登山建议
- ✅ 在 Network 标签中看到成功的 Edge Function 调用
- ✅ 在 Supabase Dashboard 中看到 Edge Function 的调用日志

**🎉 恭喜！你已经成功完成了从 Google AI Studio 到 Supabase 的迁移！**
