-- =============================================
-- Alpine Explorer Database Schema
-- =============================================

-- 启用 UUID 扩展
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- 1. Profiles 表 (用户资料)
-- =============================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  avatar_url TEXT,
  climbing_level TEXT CHECK (climbing_level IN ('beginner', 'intermediate', 'expert')) DEFAULT 'beginner',
  bio TEXT,
  total_climbs INTEGER DEFAULT 0,
  followers_count INTEGER DEFAULT 0,
  following_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 为 profiles 表创建索引
CREATE INDEX IF NOT EXISTS idx_profiles_username ON public.profiles(username);
CREATE INDEX IF NOT EXISTS idx_profiles_created_at ON public.profiles(created_at DESC);

-- =============================================
-- 2. Expeditions 表 (登山计划)
-- =============================================
CREATE TABLE IF NOT EXISTS public.expeditions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  location TEXT NOT NULL,
  date DATE NOT NULL,
  notes TEXT,
  status TEXT CHECK (status IN ('planning', 'in_progress', 'completed', 'cancelled')) DEFAULT 'planning',
  difficulty TEXT CHECK (difficulty IN ('easy', 'moderate', 'hard', 'extreme')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 为 expeditions 表创建索引
CREATE INDEX IF NOT EXISTS idx_expeditions_user_id ON public.expeditions(user_id);
CREATE INDEX IF NOT EXISTS idx_expeditions_date ON public.expeditions(date DESC);
CREATE INDEX IF NOT EXISTS idx_expeditions_status ON public.expeditions(status);

-- =============================================
-- 3. Posts 表 (社区动态)
-- =============================================
CREATE TABLE IF NOT EXISTS public.posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  caption TEXT,
  location TEXT,
  likes_count INTEGER DEFAULT 0,
  comments_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 为 posts 表创建索引
CREATE INDEX IF NOT EXISTS idx_posts_user_id ON public.posts(user_id);
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON public.posts(created_at DESC);

-- =============================================
-- 4. 自动更新 updated_at 的触发器函数
-- =============================================
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 为 profiles 表添加 updated_at 触发器
DROP TRIGGER IF EXISTS set_updated_at_profiles ON public.profiles;
CREATE TRIGGER set_updated_at_profiles
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- 为 expeditions 表添加 updated_at 触发器
DROP TRIGGER IF EXISTS set_updated_at_expeditions ON public.expeditions;
CREATE TRIGGER set_updated_at_expeditions
  BEFORE UPDATE ON public.expeditions
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- =============================================
-- 5. 新用户注册时自动创建 Profile
-- =============================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', 'user_' || substr(NEW.id::text, 1, 8)),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', NULL)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 为 auth.users 添加触发器
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- =============================================
-- 6. Row Level Security (RLS) 策略
-- =============================================

-- 启用 RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expeditions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;

-- ========== Profiles RLS 策略 ==========

-- 所有人可以查看所有用户资料（公开只读）
CREATE POLICY "profiles_select_public"
  ON public.profiles
  FOR SELECT
  USING (true);

-- 用户只能插入自己的资料
CREATE POLICY "profiles_insert_own"
  ON public.profiles
  FOR INSERT
  WITH CHECK (auth.uid() = id);

-- 用户只能更新自己的资料
CREATE POLICY "profiles_update_own"
  ON public.profiles
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- 用户只能删除自己的资料
CREATE POLICY "profiles_delete_own"
  ON public.profiles
  FOR DELETE
  USING (auth.uid() = id);

-- ========== Expeditions RLS 策略 ==========

-- 用户只能查看自己的探险记录
CREATE POLICY "expeditions_select_own"
  ON public.expeditions
  FOR SELECT
  USING (auth.uid() = user_id);

-- 用户只能创建属于自己的探险记录
CREATE POLICY "expeditions_insert_own"
  ON public.expeditions
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- 用户只能更新自己的探险记录
CREATE POLICY "expeditions_update_own"
  ON public.expeditions
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 用户只能删除自己的探险记录
CREATE POLICY "expeditions_delete_own"
  ON public.expeditions
  FOR DELETE
  USING (auth.uid() = user_id);

-- ========== Posts RLS 策略 ==========

-- 所有人可以查看所有帖子（公开只读）
CREATE POLICY "posts_select_public"
  ON public.posts
  FOR SELECT
  USING (true);

-- 用户只能创建属于自己的帖子
CREATE POLICY "posts_insert_own"
  ON public.posts
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- 用户只能更新自己的帖子
CREATE POLICY "posts_update_own"
  ON public.posts
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 用户只能删除自己的帖子
CREATE POLICY "posts_delete_own"
  ON public.posts
  FOR DELETE
  USING (auth.uid() = user_id);

-- =============================================
-- 7. 创建视图：用户的探险统计
-- =============================================
CREATE OR REPLACE VIEW public.user_expedition_stats AS
SELECT
  user_id,
  COUNT(*) as total_expeditions,
  COUNT(*) FILTER (WHERE status = 'completed') as completed_expeditions,
  COUNT(*) FILTER (WHERE status = 'planning') as planned_expeditions,
  COUNT(*) FILTER (WHERE status = 'in_progress') as ongoing_expeditions
FROM public.expeditions
GROUP BY user_id;

-- =============================================
-- 完成！
-- =============================================
-- 使用说明：
-- 1. 在 Supabase Dashboard > SQL Editor 中执行此脚本
-- 2. 确保在 Authentication > Settings 中启用了 Email 认证
-- 3. 测试 RLS 策略是否正常工作
