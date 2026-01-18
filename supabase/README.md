# Alpine Explorer - Supabase 数据库设置指南

## 📋 快速开始

### 1. 在 Supabase Dashboard 中执行 SQL

1. 登录 [Supabase Dashboard](https://app.supabase.com/)
2. 选择你的项目
3. 进入 **SQL Editor**
4. 创建新查询
5. 复制 `schema.sql` 的全部内容并执行

### 2. 验证数据库结构

执行完成后，检查以下内容：

#### 表结构
- ✅ `public.profiles` - 用户资料表
- ✅ `public.expeditions` - 探险记录表
- ✅ `public.posts` - 社区帖子表

#### 触发器
- ✅ `on_auth_user_created` - 新用户注册时自动创建 profile
- ✅ `set_updated_at_profiles` - 自动更新 profiles.updated_at
- ✅ `set_updated_at_expeditions` - 自动更新 expeditions.updated_at

#### RLS 策略
在 **Authentication > Policies** 中验证：

**Profiles 表：**
- ✅ `profiles_select_public` - 所有人可查看
- ✅ `profiles_insert_own` - 用户只能创建自己的资料
- ✅ `profiles_update_own` - 用户只能更新自己的资料
- ✅ `profiles_delete_own` - 用户只能删除自己的资料

**Expeditions 表：**
- ✅ `expeditions_select_own` - 用户只能查看自己的记录
- ✅ `expeditions_insert_own` - 用户只能创建自己的记录
- ✅ `expeditions_update_own` - 用户只能更新自己的记录
- ✅ `expeditions_delete_own` - 用户只能删除自己的记录

**Posts 表：**
- ✅ `posts_select_public` - 所有人可查看
- ✅ `posts_insert_own` - 用户只能创建自己的帖子
- ✅ `posts_update_own` - 用户只能更新自己的帖子
- ✅ `posts_delete_own` - 用户只能删除自己的帖子

### 3. 测试 RLS 策略

在 SQL Editor 中运行以下测试查询：

```sql
-- 测试 1: 查看所有用户资料（应该成功）
SELECT * FROM public.profiles;

-- 测试 2: 尝试查看其他用户的探险记录（应该只返回自己的）
SELECT * FROM public.expeditions;

-- 测试 3: 查看所有帖子（应该成功）
SELECT * FROM public.posts;
```

### 4. 启用 Email 认证

1. 进入 **Authentication > Providers**
2. 启用 **Email** 认证
3. 配置邮件模板（可选）

## 🔧 数据库架构说明

### Profiles 表
存储用户的公开资料信息。

**字段：**
- `id` (UUID, PK) - 关联 auth.users
- `username` (TEXT, UNIQUE) - 用户名
- `avatar_url` (TEXT) - 头像 URL
- `climbing_level` (ENUM) - 攀登等级：beginner/intermediate/expert
- `bio` (TEXT) - 个人简介
- `total_climbs` (INTEGER) - 总登顶次数
- `followers_count` (INTEGER) - 粉丝数
- `following_count` (INTEGER) - 关注数

**RLS 规则：**
- 公开只读（所有人可查看）
- 用户只能修改自己的资料

### Expeditions 表
存储用户的登山计划和记录。

**字段：**
- `id` (UUID, PK) - 主键
- `user_id` (UUID, FK) - 关联 profiles.id
- `title` (TEXT) - 探险标题
- `location` (TEXT) - 地点
- `date` (DATE) - 日期
- `notes` (TEXT) - 备注
- `status` (ENUM) - 状态：planning/in_progress/completed/cancelled
- `difficulty` (ENUM) - 难度：easy/moderate/hard/extreme

**RLS 规则：**
- 用户只能增删改查自己的探险记录

### Posts 表
存储社区动态和照片分享。

**字段：**
- `id` (UUID, PK) - 主键
- `user_id` (UUID, FK) - 关联 profiles.id
- `image_url` (TEXT) - 图片 URL
- `caption` (TEXT) - 描述
- `location` (TEXT) - 地点
- `likes_count` (INTEGER) - 点赞数
- `comments_count` (INTEGER) - 评论数

**RLS 规则：**
- 公开只读（所有人可查看）
- 用户只能修改自己的帖子

## 📊 视图

### user_expedition_stats
提供用户的探险统计信息。

**字段：**
- `user_id` - 用户 ID
- `total_expeditions` - 总探险次数
- `completed_expeditions` - 已完成次数
- `planned_expeditions` - 计划中次数
- `ongoing_expeditions` - 进行中次数

## 🔐 安全性

### Row Level Security (RLS)
所有表都启用了 RLS，确保：
1. 用户只能访问自己的私有数据
2. 公开数据对所有人可见
3. 防止未授权的数据修改

### 触发器
1. **自动创建 Profile** - 新用户注册时自动创建对应的 profile 记录
2. **自动更新时间戳** - 记录更新时自动更新 `updated_at` 字段

## 🚀 下一步

1. ✅ 执行 `schema.sql`
2. ✅ 验证表结构和 RLS 策略
3. ⏭️ 创建 Supabase Edge Functions（用于 Gemini AI 调用）
4. ⏭️ 在前端集成认证和数据操作

## 📚 相关文档

- [Supabase Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
- [Supabase Database Triggers](https://supabase.com/docs/guides/database/postgres/triggers)
- [TypeScript Support](https://supabase.com/docs/reference/javascript/typescript-support)
