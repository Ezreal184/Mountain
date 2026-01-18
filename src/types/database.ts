/**
 * Alpine Explorer - Supabase Database Types
 * 
 * 这些类型定义与数据库 Schema 保持同步
 * 提供完整的 TypeScript 类型安全和自动补全
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

// =============================================
// 枚举类型定义
// =============================================

export type ClimbingLevel = 'beginner' | 'intermediate' | 'expert';

export type ExpeditionStatus = 'planning' | 'in_progress' | 'completed' | 'cancelled';

export type ExpeditionDifficulty = 'easy' | 'moderate' | 'hard' | 'extreme';

// =============================================
// 数据库表类型定义
// =============================================

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string;
          avatar_url: string | null;
          climbing_level: ClimbingLevel;
          bio: string | null;
          total_climbs: number;
          followers_count: number;
          following_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          username: string;
          avatar_url?: string | null;
          climbing_level?: ClimbingLevel;
          bio?: string | null;
          total_climbs?: number;
          followers_count?: number;
          following_count?: number;
        };
        Update: {
          id?: string;
          username?: string;
          avatar_url?: string | null;
          climbing_level?: ClimbingLevel;
          bio?: string | null;
          total_climbs?: number;
          followers_count?: number;
          following_count?: number;
        };
      };
      expeditions: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          location: string;
          date: string;
          notes: string | null;
          status: ExpeditionStatus;
          difficulty: ExpeditionDifficulty | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          location: string;
          date: string;
          notes?: string | null;
          status?: ExpeditionStatus;
          difficulty?: ExpeditionDifficulty | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          location?: string;
          date?: string;
          notes?: string | null;
          status?: ExpeditionStatus;
          difficulty?: ExpeditionDifficulty | null;
        };
      };
      posts: {
        Row: {
          id: string;
          user_id: string;
          image_url: string;
          caption: string | null;
          location: string | null;
          likes_count: number;
          comments_count: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          image_url: string;
          caption?: string | null;
          location?: string | null;
          likes_count?: number;
          comments_count?: number;
        };
        Update: {
          id?: string;
          user_id?: string;
          image_url?: string;
          caption?: string | null;
          location?: string | null;
          likes_count?: number;
          comments_count?: number;
        };
      };
    };
    Views: {
      user_expedition_stats: {
        Row: {
          user_id: string;
          total_expeditions: number;
          completed_expeditions: number;
          planned_expeditions: number;
          ongoing_expeditions: number;
        };
      };
    };
    Functions: {
      // Edge Functions 将在这里定义
    };
  };
}

// =============================================
// 便捷类型别名
// =============================================

export type Profile = Database['public']['Tables']['profiles']['Row'];
export type ProfileInsert = Database['public']['Tables']['profiles']['Insert'];
export type ProfileUpdate = Database['public']['Tables']['profiles']['Update'];

export type Expedition = Database['public']['Tables']['expeditions']['Row'];
export type ExpeditionInsert = Database['public']['Tables']['expeditions']['Insert'];
export type ExpeditionUpdate = Database['public']['Tables']['expeditions']['Update'];

export type Post = Database['public']['Tables']['posts']['Row'];
export type PostInsert = Database['public']['Tables']['posts']['Insert'];
export type PostUpdate = Database['public']['Tables']['posts']['Update'];

export type UserExpeditionStats = Database['public']['Views']['user_expedition_stats']['Row'];

// =============================================
// 扩展类型：带关联数据的查询结果
// =============================================

/**
 * 带用户信息的帖子
 */
export interface PostWithProfile extends Post {
  profiles: Profile;
}

/**
 * 带用户信息的探险记录
 */
export interface ExpeditionWithProfile extends Expedition {
  profiles: Profile;
}

/**
 * 带统计信息的用户资料
 */
export interface ProfileWithStats extends Profile {
  user_expedition_stats?: UserExpeditionStats;
}
