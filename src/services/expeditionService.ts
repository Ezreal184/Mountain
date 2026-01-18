/**
 * Expedition Service
 * 处理所有与探险记录相关的数据库操作
 */

import { supabase } from '../lib/supabase';
import type {
  Expedition,
  ExpeditionInsert,
  ExpeditionUpdate,
  ExpeditionWithProfile,
} from '../types/database';

/**
 * 获取当前用户的所有探险记录
 */
export const getUserExpeditions = async (): Promise<Expedition[]> => {
  const { data, error } = await supabase
    .from('expeditions')
    .select('*')
    .order('date', { ascending: false });

  if (error) throw error;
  return data || [];
};

/**
 * 创建新的探险记录
 */
export const createExpedition = async (
  expedition: Omit<ExpeditionInsert, 'user_id'>
): Promise<Expedition> => {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) throw new Error('用户未登录');

  const { data, error } = await supabase
    .from('expeditions')
    .insert({
      ...expedition,
      user_id: user.id,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
};

/**
 * 更新探险记录
 */
export const updateExpedition = async (
  id: string,
  updates: ExpeditionUpdate
): Promise<Expedition> => {
  const { data, error } = await supabase
    .from('expeditions')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

/**
 * 删除探险记录
 */
export const deleteExpedition = async (id: string): Promise<void> => {
  const { error } = await supabase
    .from('expeditions')
    .delete()
    .eq('id', id);

  if (error) throw error;
};

/**
 * 获取带用户信息的探险记录（用于公开展示）
 */
export const getExpeditionsWithProfiles = async (): Promise<ExpeditionWithProfile[]> => {
  const { data, error } = await supabase
    .from('expeditions')
    .select(`
      *,
      profiles (*)
    `)
    .eq('status', 'completed')
    .order('date', { ascending: false })
    .limit(20);

  if (error) throw error;
  return data as ExpeditionWithProfile[];
};

/**
 * 更新探险状态
 */
export const updateExpeditionStatus = async (
  id: string,
  status: Expedition['status']
): Promise<Expedition> => {
  return updateExpedition(id, { status });
};
