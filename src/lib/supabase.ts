import { createClient } from '@supabase/supabase-js';
import type { Database } from '../types/database';

// 从环境变量中获取 Supabase 配置
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    '缺少 Supabase 环境变量。请在 .env.local 文件中配置 VITE_SUPABASE_URL 和 VITE_SUPABASE_ANON_KEY'
  );
}

/**
 * Supabase 客户端实例
 * 用于所有前端与 Supabase 的交互（认证、数据库、Edge Functions）
 * 
 * 使用泛型 <Database> 提供完整的类型安全
 */
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
});

// 导出类型以便在其他文件中使用
export type { Database } from '../types/database';
