/**
 * Profile Service
 * 处理所有与用户资料相关的数据库操作
 */

import { supabase } from '../lib/supabase';
import type {
  Profile,
  ProfileUpdate,
  ProfileWithStats,
} from '../types/database';

/**
 * 获取当前用户的资料
 */
export const getCurrentUserProfile = async (): Promise<Profile | null> => {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) return null;

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (error) throw error;
  return data;
};

/**
 * 根据用户名获取用户资料
 */
export const getProfileByUsername = async (username: string): Promise<Profile | null> => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('username', username)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null; // 未找到
    throw error;
  }
  return data;
};

/**
 * 根据 ID 获取用户资料
 */
export const getProfileById = async (id: string): Promise<Profile | null> => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }
  return data;
};

/**
 * 更新当前用户的资料
 */
export const updateCurrentUserProfile = async (
  updates: ProfileUpdate
): Promise<Profile> => {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) throw new Error('用户未登录');

  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', user.id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

/**
 * 获取带统计信息的用户资料
 */
export const getProfileWithStats = async (userId: string): Promise<ProfileWithStats | null> => {
  const { data, error } = await supabase
    .from('profiles')
    .select(`
      *,
      user_expedition_stats (*)
    `)
    .eq('id', userId)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }
  return data as ProfileWithStats;
};

/**
 * 搜索用户（按用户名）
 */
export const searchProfiles = async (query: string): Promise<Profile[]> => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .ilike('username', `%${query}%`)
    .limit(10);

  if (error) throw error;
  return data || [];
};

/**
 * 增加用户的登顶次数
 */
export const incrementTotalClimbs = async (userId: string): Promise<void> => {
  const { error } = await supabase.rpc('increment_total_climbs', {
    user_id: userId,
  });

  if (error) {
    // 如果 RPC 函数不存在，使用备用方案
    const profile = await getProfileById(userId);
    if (profile) {
      await supabase
        .from('profiles')
        .update({ total_climbs: profile.total_climbs + 1 })
        .eq('id', userId);
    }
  }
};
