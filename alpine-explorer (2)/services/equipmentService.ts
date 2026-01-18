import { isSupabaseConfigured, getSupabase } from './supabase';
import type { Equipment, CartItem, CartItemWithEquipment } from '../types/database';

// ============================================
// 装备服务
// ============================================

/**
 * 获取所有装备（支持分类筛选）
 */
export async function getEquipment(category?: string): Promise<Equipment[]> {
  if (!isSupabaseConfigured()) {
    return [];
  }

  let query = getSupabase()
    .from('equipment')
    .select('*')
    .order('created_at', { ascending: false });

  if (category) {
    query = query.eq('category', category);
  }

  const { data, error } = await query;

  if (error) {
    console.error('获取装备失败:', error);
    throw error;
  }

  return data ?? [];
}

/**
 * 通过 ID 获取单个装备
 */
export async function getEquipmentById(id: string): Promise<Equipment | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const { data, error } = await getSupabase()
    .from('equipment')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    console.error('获取装备详情失败:', error);
    return null;
  }

  return data;
}

/**
 * 搜索装备
 */
export async function searchEquipment(query: string): Promise<Equipment[]> {
  if (!isSupabaseConfigured()) {
    return [];
  }

  const { data, error } = await getSupabase()
    .from('equipment')
    .select('*')
    .or(`name.ilike.%${query}%,brand.ilike.%${query}%,description.ilike.%${query}%`)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('搜索装备失败:', error);
    throw error;
  }

  return data ?? [];
}

// ============================================
// 购物车功能
// ============================================

/**
 * 获取当前用户的购物车
 */
export async function getCart(): Promise<CartItemWithEquipment[]> {
  if (!isSupabaseConfigured()) {
    return [];
  }

  const { data: { user } } = await getSupabase().auth.getUser();
  
  if (!user) {
    return [];
  }

  const { data, error } = await getSupabase()
    .from('cart_items')
    .select(`
      *,
      equipment:equipment_id (*)
    `)
    .eq('user_id', user.id);

  if (error) {
    console.error('获取购物车失败:', error);
    throw error;
  }

  return data as CartItemWithEquipment[];
}

/**
 * 添加装备到购物车
 */
export async function addToCart(equipmentId: string, quantity: number = 1): Promise<CartItem> {
  if (!isSupabaseConfigured()) {
    throw new Error('后端服务未配置');
  }

  const { data: { user } } = await getSupabase().auth.getUser();
  
  if (!user) {
    throw new Error('未认证');
  }

  // 检查是否已存在
  const { data: existing } = await getSupabase()
    .from('cart_items')
    .select('*')
    .eq('user_id', user.id)
    .eq('equipment_id', equipmentId)
    .maybeSingle();

  if (existing) {
    // 更新数量
    const { data, error } = await getSupabase()
      .from('cart_items')
      .update({ quantity: existing.quantity + quantity })
      .eq('id', existing.id)
      .select()
      .single();

    if (error) {
      console.error('更新购物车失败:', error);
      throw error;
    }

    return data;
  } else {
    // 新增
    const { data, error } = await getSupabase()
      .from('cart_items')
      .insert({
        user_id: user.id,
        equipment_id: equipmentId,
        quantity,
      })
      .select()
      .single();

    if (error) {
      console.error('添加到购物车失败:', error);
      throw error;
    }

    return data;
  }
}

/**
 * 更新购物车商品数量
 */
export async function updateCartItemQuantity(cartItemId: string, quantity: number): Promise<void> {
  if (!isSupabaseConfigured()) {
    throw new Error('后端服务未配置');
  }

  const { data: { user } } = await getSupabase().auth.getUser();
  
  if (!user) {
    throw new Error('未认证');
  }

  if (quantity <= 0) {
    await removeFromCart(cartItemId);
    return;
  }

  const { error } = await getSupabase()
    .from('cart_items')
    .update({ quantity })
    .eq('id', cartItemId)
    .eq('user_id', user.id);

  if (error) {
    console.error('更新购物车数量失败:', error);
    throw error;
  }
}

/**
 * 从购物车移除商品
 */
export async function removeFromCart(cartItemId: string): Promise<void> {
  if (!isSupabaseConfigured()) {
    throw new Error('后端服务未配置');
  }

  const { data: { user } } = await getSupabase().auth.getUser();
  
  if (!user) {
    throw new Error('未认证');
  }

  const { error } = await getSupabase()
    .from('cart_items')
    .delete()
    .eq('id', cartItemId)
    .eq('user_id', user.id);

  if (error) {
    console.error('移除购物车商品失败:', error);
    throw error;
  }
}

/**
 * 清空购物车
 */
export async function clearCart(): Promise<void> {
  if (!isSupabaseConfigured()) {
    throw new Error('后端服务未配置');
  }

  const { data: { user } } = await getSupabase().auth.getUser();
  
  if (!user) {
    throw new Error('未认证');
  }

  const { error } = await getSupabase()
    .from('cart_items')
    .delete()
    .eq('user_id', user.id);

  if (error) {
    console.error('清空购物车失败:', error);
    throw error;
  }
}
