# 技术设计文档：Alpine Explorer 的 Supabase 后端

## 概述

本文档为 Alpine Explorer（Summit Reach）应用程序提供 Supabase 后端实现的技术蓝图。涵盖数据库架构设计、行级安全策略、TypeScript 接口和所需的数据库操作。

## 架构

```
┌─────────────────────────────────────────────────────────────────┐
│                        前端 (React)                              │
├─────────────────────────────────────────────────────────────────┤
│                    Supabase 客户端 SDK                           │
├──────────────┬──────────────┬──────────────┬───────────────────┤
│   认证       │   数据库      │   存储       │   实时            │
│   (JWT)      │   (Postgres) │   (S3)       │   (WebSocket)     │
├──────────────┴──────────────┴──────────────┴───────────────────┤
│                    行级安全 (RLS)                                │
├─────────────────────────────────────────────────────────────────┤
│                    PostgreSQL 数据库                             │
└─────────────────────────────────────────────────────────────────┘
```

## 组件和接口

### 数据库架构

---

#### 表：`profiles`（用户档案）

链接到 Supabase Auth 的扩展用户档案数据。

| 列名 | 类型 | 约束 | 描述 |
|--------|------|-------------|-------------|
| `id` | `uuid` | PRIMARY KEY, REFERENCES auth.users(id) ON DELETE CASCADE | 链接到认证用户 |
| `name` | `text` | NOT NULL | 显示名称 |
| `title` | `text` | | 专业头衔（如"阿尔卑斯登山家"） |
| `bio` | `text` | | 用户简介 |
| `avatar_url` | `text` | | 头像图片 URL |
| `banner_url` | `text` | | 档案横幅图片 URL |
| `climbs_count` | `integer` | DEFAULT 0 | 记录的攀登次数 |
| `created_at` | `timestamptz` | DEFAULT now() | 记录创建时间戳 |
| `updated_at` | `timestamptz` | DEFAULT now() | 最后更新时间戳 |

**索引：** `id` 上的主键

---

#### 表：`posts`（帖子）

带有图片和位置数据的用户探险帖子。

| 列名 | 类型 | 约束 | 描述 |
|--------|------|-------------|-------------|
| `id` | `uuid` | PRIMARY KEY, DEFAULT gen_random_uuid() | 唯一标识符 |
| `user_id` | `uuid` | NOT NULL, REFERENCES profiles(id) ON DELETE CASCADE | 帖子作者 |
| `title` | `text` | NOT NULL | 帖子标题 |
| `location` | `text` | | 位置名称 |
| `date` | `date` | | 探险日期 |
| `image_url` | `text` | | 主图片 URL |
| `alt_text` | `text` | | 图片替代文本（无障碍） |
| `content` | `text` | | 帖子正文/描述 |
| `likes_count` | `integer` | DEFAULT 0 | 缓存的点赞数 |
| `comments_count` | `integer` | DEFAULT 0 | 缓存的评论数 |
| `created_at` | `timestamptz` | DEFAULT now() | 记录创建时间戳 |

**索引：** `user_id`, `created_at DESC`

---

#### 表：`likes`（点赞）

帖子点赞关系。

| 列名 | 类型 | 约束 | 描述 |
|--------|------|-------------|-------------|
| `id` | `uuid` | PRIMARY KEY, DEFAULT gen_random_uuid() | 唯一标识符 |
| `user_id` | `uuid` | NOT NULL, REFERENCES profiles(id) ON DELETE CASCADE | 点赞用户 |
| `post_id` | `uuid` | NOT NULL, REFERENCES posts(id) ON DELETE CASCADE | 被点赞的帖子 |
| `created_at` | `timestamptz` | DEFAULT now() | 点赞时间戳 |

**约束：** UNIQUE(user_id, post_id)
**索引：** `post_id`, `user_id`

---

#### 表：`comments`（评论）

帖子评论。

| 列名 | 类型 | 约束 | 描述 |
|--------|------|-------------|-------------|
| `id` | `uuid` | PRIMARY KEY, DEFAULT gen_random_uuid() | 唯一标识符 |
| `user_id` | `uuid` | NOT NULL, REFERENCES profiles(id) ON DELETE CASCADE | 评论作者 |
| `post_id` | `uuid` | NOT NULL, REFERENCES posts(id) ON DELETE CASCADE | 父帖子 |
| `content` | `text` | NOT NULL | 评论文本 |
| `created_at` | `timestamptz` | DEFAULT now() | 评论时间戳 |

**索引：** `post_id`, `user_id`, `created_at DESC`

---

#### 表：`follows`（关注）

用户关注关系。

| 列名 | 类型 | 约束 | 描述 |
|--------|------|-------------|-------------|
| `id` | `uuid` | PRIMARY KEY, DEFAULT gen_random_uuid() | 唯一标识符 |
| `follower_id` | `uuid` | NOT NULL, REFERENCES profiles(id) ON DELETE CASCADE | 关注者 |
| `following_id` | `uuid` | NOT NULL, REFERENCES profiles(id) ON DELETE CASCADE | 被关注者 |
| `created_at` | `timestamptz` | DEFAULT now() | 关注时间戳 |

**约束：** UNIQUE(follower_id, following_id), CHECK(follower_id != following_id)
**索引：** `follower_id`, `following_id`

---

#### 表：`equipment`（装备）

登山装备目录。

| 列名 | 类型 | 约束 | 描述 |
|--------|------|-------------|-------------|
| `id` | `uuid` | PRIMARY KEY, DEFAULT gen_random_uuid() | 唯一标识符 |
| `name` | `text` | NOT NULL | 产品名称 |
| `brand` | `text` | NOT NULL | 品牌名称 |
| `price` | `decimal(10,2)` | NOT NULL | 价格（人民币） |
| `category` | `text` | NOT NULL | 类别（五金、服装、安全、背包） |
| `image_url` | `text` | | 主产品图片 |
| `description` | `text` | | 产品描述 |
| `gallery` | `text[]` | | 图库图片 URL 数组 |
| `created_at` | `timestamptz` | DEFAULT now() | 记录创建时间戳 |

**索引：** `category`

---

#### 表：`equipment_reviews`（装备评价）

用户对装备的评价。

| 列名 | 类型 | 约束 | 描述 |
|--------|------|-------------|-------------|
| `id` | `uuid` | PRIMARY KEY, DEFAULT gen_random_uuid() | 唯一标识符 |
| `equipment_id` | `uuid` | NOT NULL, REFERENCES equipment(id) ON DELETE CASCADE | 被评价的装备 |
| `user_id` | `uuid` | NOT NULL, REFERENCES profiles(id) ON DELETE CASCADE | 评价作者 |
| `rating` | `integer` | NOT NULL, CHECK(rating >= 1 AND rating <= 5) | 1-5 星评分 |
| `comment` | `text` | | 评价文本 |
| `created_at` | `timestamptz` | DEFAULT now() | 评价时间戳 |

**约束：** UNIQUE(equipment_id, user_id)
**索引：** `equipment_id`, `user_id`

---

#### 表：`cart_items`（购物车项）

用户购物车。

| 列名 | 类型 | 约束 | 描述 |
|--------|------|-------------|-------------|
| `id` | `uuid` | PRIMARY KEY, DEFAULT gen_random_uuid() | 唯一标识符 |
| `user_id` | `uuid` | NOT NULL, REFERENCES profiles(id) ON DELETE CASCADE | 购物车所有者 |
| `equipment_id` | `uuid` | NOT NULL, REFERENCES equipment(id) ON DELETE CASCADE | 装备项 |
| `quantity` | `integer` | DEFAULT 1, CHECK(quantity > 0) | 商品数量 |
| `created_at` | `timestamptz` | DEFAULT now() | 添加时间戳 |

**约束：** UNIQUE(user_id, equipment_id)
**索引：** `user_id`

---

#### 表：`notifications`（通知）

用户通知。

| 列名 | 类型 | 约束 | 描述 |
|--------|------|-------------|-------------|
| `id` | `uuid` | PRIMARY KEY, DEFAULT gen_random_uuid() | 唯一标识符 |
| `user_id` | `uuid` | NOT NULL, REFERENCES profiles(id) ON DELETE CASCADE | 通知接收者 |
| `type` | `text` | NOT NULL, CHECK(type IN ('safety', 'community', 'achievement', 'social')) | 通知类别 |
| `title` | `text` | NOT NULL | 通知标题 |
| `body` | `text` | | 通知消息 |
| `icon` | `text` | | Material 图标名称 |
| `read` | `boolean` | DEFAULT false | 已读状态 |
| `created_at` | `timestamptz` | DEFAULT now() | 通知时间戳 |

**索引：** `user_id`, `created_at DESC`, `read`

---

#### 表：`user_preferences`（用户偏好设置）

用户应用设置。

| 列名 | 类型 | 约束 | 描述 |
|--------|------|-------------|-------------|
| `id` | `uuid` | PRIMARY KEY, REFERENCES profiles(id) ON DELETE CASCADE | 链接到档案 |
| `notifications_enabled` | `boolean` | DEFAULT true | 推送通知开关 |
| `safety_alerts` | `boolean` | DEFAULT true | 安全警报开关 |
| `units` | `text` | DEFAULT 'metric', CHECK(units IN ('metric', 'imperial')) | 计量单位 |
| `auto_summary` | `boolean` | DEFAULT true | AI 每日简报开关 |
| `updated_at` | `timestamptz` | DEFAULT now() | 最后更新时间戳 |

---

## 数据模型

### 实体关系图

```
┌──────────────┐       ┌──────────────┐       ┌──────────────┐
│  auth.users  │       │   profiles   │       │    posts     │
│──────────────│       │──────────────│       │──────────────│
│ id (PK)      │◄──────│ id (PK/FK)   │◄──────│ user_id (FK) │
│ email        │       │ name         │       │ id (PK)      │
│ ...          │       │ title        │       │ title        │
└──────────────┘       │ bio          │       │ location     │
                       │ avatar_url   │       │ content      │
                       │ banner_url   │       │ image_url    │
                       │ climbs_count │       │ likes_count  │
                       └──────────────┘       └──────────────┘
                              │                      │
                              │                      │
              ┌───────────────┼───────────────┐      │
              │               │               │      │
              ▼               ▼               ▼      ▼
       ┌──────────┐    ┌──────────┐    ┌──────────────┐
       │ follows  │    │  likes   │    │   comments   │
       │──────────│    │──────────│    │──────────────│
       │follower  │    │ user_id  │    │ user_id (FK) │
       │following │    │ post_id  │    │ post_id (FK) │
       └──────────┘    └──────────┘    │ content      │
                                       └──────────────┘

┌──────────────┐       ┌──────────────────┐       ┌──────────────┐
│  equipment   │◄──────│ equipment_reviews│       │  cart_items  │
│──────────────│       │──────────────────│       │──────────────│
│ id (PK)      │       │ equipment_id(FK) │       │ user_id (FK) │
│ name         │       │ user_id (FK)     │       │ equipment_id │
│ brand        │       │ rating           │       │ quantity     │
│ price        │       │ comment          │       └──────────────┘
│ category     │       └──────────────────┘
│ gallery[]    │
└──────────────┘

┌──────────────────┐       ┌──────────────────┐
│  notifications   │       │ user_preferences │
│──────────────────│       │──────────────────│
│ user_id (FK)     │       │ id (PK/FK)       │
│ type             │       │ notifications    │
│ title            │       │ safety_alerts    │
│ body             │       │ units            │
│ read             │       │ auto_summary     │
└──────────────────┘       └──────────────────┘
```

---

## 行级安全 (RLS) 策略

### profiles（用户档案）

| 操作 | 策略名称 | 规则 |
|-----------|-------------|------|
| SELECT | `profiles_select_all` | `true`（公开读取） |
| INSERT | `profiles_insert_own` | `auth.uid() = id` |
| UPDATE | `profiles_update_own` | `auth.uid() = id` |
| DELETE | `profiles_delete_own` | `auth.uid() = id` |

### posts（帖子）

| 操作 | 策略名称 | 规则 |
|-----------|-------------|------|
| SELECT | `posts_select_all` | `true`（公开读取） |
| INSERT | `posts_insert_own` | `auth.uid() = user_id` |
| UPDATE | `posts_update_own` | `auth.uid() = user_id` |
| DELETE | `posts_delete_own` | `auth.uid() = user_id` |

### likes（点赞）

| 操作 | 策略名称 | 规则 |
|-----------|-------------|------|
| SELECT | `likes_select_all` | `true`（公开读取用于计数） |
| INSERT | `likes_insert_own` | `auth.uid() = user_id` |
| DELETE | `likes_delete_own` | `auth.uid() = user_id` |

### comments（评论）

| 操作 | 策略名称 | 规则 |
|-----------|-------------|------|
| SELECT | `comments_select_all` | `true`（公开读取） |
| INSERT | `comments_insert_own` | `auth.uid() = user_id` |
| UPDATE | `comments_update_own` | `auth.uid() = user_id` |
| DELETE | `comments_delete_own` | `auth.uid() = user_id` |

### follows（关注）

| 操作 | 策略名称 | 规则 |
|-----------|-------------|------|
| SELECT | `follows_select_all` | `true`（公开读取） |
| INSERT | `follows_insert_own` | `auth.uid() = follower_id` |
| DELETE | `follows_delete_own` | `auth.uid() = follower_id` |

### equipment（装备）

| 操作 | 策略名称 | 规则 |
|-----------|-------------|------|
| SELECT | `equipment_select_all` | `true`（公开读取） |
| INSERT | `equipment_insert_admin` | `false`（仅管理员通过 service role） |
| UPDATE | `equipment_update_admin` | `false`（仅管理员通过 service role） |
| DELETE | `equipment_delete_admin` | `false`（仅管理员通过 service role） |

### equipment_reviews（装备评价）

| 操作 | 策略名称 | 规则 |
|-----------|-------------|------|
| SELECT | `reviews_select_all` | `true`（公开读取） |
| INSERT | `reviews_insert_auth` | `auth.uid() = user_id` |
| UPDATE | `reviews_update_own` | `auth.uid() = user_id` |
| DELETE | `reviews_delete_own` | `auth.uid() = user_id` |

### cart_items（购物车项）

| 操作 | 策略名称 | 规则 |
|-----------|-------------|------|
| SELECT | `cart_select_own` | `auth.uid() = user_id` |
| INSERT | `cart_insert_own` | `auth.uid() = user_id` |
| UPDATE | `cart_update_own` | `auth.uid() = user_id` |
| DELETE | `cart_delete_own` | `auth.uid() = user_id` |

### notifications（通知）

| 操作 | 策略名称 | 规则 |
|-----------|-------------|------|
| SELECT | `notifications_select_own` | `auth.uid() = user_id` |
| INSERT | `notifications_insert_system` | `false`（仅系统/触发器） |
| UPDATE | `notifications_update_own` | `auth.uid() = user_id` |
| DELETE | `notifications_delete_own` | `auth.uid() = user_id` |

### user_preferences（用户偏好设置）

| 操作 | 策略名称 | 规则 |
|-----------|-------------|------|
| SELECT | `preferences_select_own` | `auth.uid() = id` |
| INSERT | `preferences_insert_own` | `auth.uid() = id` |
| UPDATE | `preferences_update_own` | `auth.uid() = id` |

---

## 正确性属性

*属性是在系统所有有效执行中应保持为真的特征或行为——本质上是关于系统应该做什么的正式声明。*

### 属性 1：档案-认证链接完整性
*对于任何*档案记录，`id` 必须对应有效的 `auth.users` 记录，确保不存在孤立的档案。
**验证：需求 1.2, 2.1**

### 属性 2：点赞唯一性
*对于任何*用户和帖子组合，最多只能存在一条点赞记录，防止重复点赞。
**验证：需求 3.4, 3.5**

### 属性 3：关注自我防止
*对于任何*关注记录，`follower_id` 不能等于 `following_id`，防止用户关注自己。
**验证：需求 4.1**

### 属性 4：关注唯一性
*对于任何*关注者和被关注者组合，最多只能存在一条关注记录，防止重复关注。
**验证：需求 4.3**

### 属性 5：RLS 所有者隔离
*对于任何*私有表（cart_items、notifications、user_preferences），用户只能访问自己是所有者的记录。
**验证：需求 8.6, 8.7**

### 属性 6：评分边界
*对于任何*装备评价，评分必须在 1 到 5 之间（含）。
**验证：需求 5.5**

### 属性 7：级联删除完整性
*对于任何*被删除的档案，所有关联的帖子、点赞、评论、关注、通知、购物车项和偏好设置也必须被删除。
**验证：需求 2.1, 3.1**

---

## 错误处理

| 错误场景 | HTTP 代码 | 错误消息 | 处理方式 |
|----------------|-----------|---------------|----------|
| 未认证请求访问受保护资源 | 401 | "未认证" | 重定向到登录 |
| 未授权访问（RLS 违规） | 403 | "权限被拒绝" | 显示错误提示 |
| 重复点赞/关注 | 409 | "已存在" | 切换 UI 状态 |
| 无效外键 | 400 | "引用的记录未找到" | 显示错误提示 |
| 验证错误（如评分超出范围） | 400 | "验证失败" | 显示表单错误 |
| 网络错误 | - | "网络错误" | 带退避重试 |

---

## 测试策略

### 单元测试
- 测试 TypeScript 类型守卫和验证函数
- 测试数据转换的工具函数

### 集成测试
- 针对本地 Supabase 实例测试 Supabase 客户端操作
- 使用不同用户上下文测试 RLS 策略
- 测试数据库触发器和函数

### 属性测试
- 使用随机用户/帖子组合测试点赞/关注唯一性约束
- 使用随机整数输入测试评分边界
- 使用随机档案删除测试级联删除

---

## API / 客户端接口

### TypeScript 接口


```typescript
// ============================================
// 数据库类型（从架构生成）
// ============================================

export interface Profile {
  id: string;                    // UUID，链接到 auth.users
  name: string;
  title: string | null;
  bio: string | null;
  avatar_url: string | null;
  banner_url: string | null;
  climbs_count: number;
  created_at: string;            // ISO 时间戳
  updated_at: string;            // ISO 时间戳
}

export interface Post {
  id: string;                    // UUID
  user_id: string;               // FK 到 profiles
  title: string;
  location: string | null;
  date: string | null;           // ISO 日期
  image_url: string | null;
  alt_text: string | null;
  content: string | null;
  likes_count: number;
  comments_count: number;
  created_at: string;            // ISO 时间戳
}

export interface PostWithAuthor extends Post {
  profiles: Pick<Profile, 'id' | 'name' | 'avatar_url' | 'title'>;
}

export interface Like {
  id: string;                    // UUID
  user_id: string;               // FK 到 profiles
  post_id: string;               // FK 到 posts
  created_at: string;            // ISO 时间戳
}

export interface Comment {
  id: string;                    // UUID
  user_id: string;               // FK 到 profiles
  post_id: string;               // FK 到 posts
  content: string;
  created_at: string;            // ISO 时间戳
}

export interface CommentWithAuthor extends Comment {
  profiles: Pick<Profile, 'id' | 'name' | 'avatar_url'>;
}

export interface Follow {
  id: string;                    // UUID
  follower_id: string;           // FK 到 profiles
  following_id: string;          // FK 到 profiles
  created_at: string;            // ISO 时间戳
}

export interface Equipment {
  id: string;                    // UUID
  name: string;
  brand: string;
  price: number;                 // 十进制数作为数字
  category: 'hardware' | 'clothing' | 'safety' | 'backpack';
  image_url: string | null;
  description: string | null;
  gallery: string[] | null;      // 图片 URL 数组
  created_at: string;            // ISO 时间戳
}

export interface EquipmentReview {
  id: string;                    // UUID
  equipment_id: string;          // FK 到 equipment
  user_id: string;               // FK 到 profiles
  rating: 1 | 2 | 3 | 4 | 5;
  comment: string | null;
  created_at: string;            // ISO 时间戳
}

export interface EquipmentReviewWithAuthor extends EquipmentReview {
  profiles: Pick<Profile, 'id' | 'name' | 'avatar_url'>;
}

export interface EquipmentWithReviews extends Equipment {
  equipment_reviews: EquipmentReviewWithAuthor[];
  average_rating: number | null;
  review_count: number;
}

export interface CartItem {
  id: string;                    // UUID
  user_id: string;               // FK 到 profiles
  equipment_id: string;          // FK 到 equipment
  quantity: number;
  created_at: string;            // ISO 时间戳
}

export interface CartItemWithEquipment extends CartItem {
  equipment: Equipment;
}

export type NotificationType = 'safety' | 'community' | 'achievement' | 'social';

export interface Notification {
  id: string;                    // UUID
  user_id: string;               // FK 到 profiles
  type: NotificationType;
  title: string;
  body: string | null;
  icon: string | null;           // Material 图标名称
  read: boolean;
  created_at: string;            // ISO 时间戳
}

export type UnitSystem = 'metric' | 'imperial';

export interface UserPreferences {
  id: string;                    // UUID，链接到 profiles
  notifications_enabled: boolean;
  safety_alerts: boolean;
  units: UnitSystem;
  auto_summary: boolean;
  updated_at: string;            // ISO 时间戳
}

// ============================================
// 输入类型（用于变更操作）
// ============================================

export interface ProfileUpdate {
  name?: string;
  title?: string;
  bio?: string;
  avatar_url?: string;
  banner_url?: string;
}

export interface PostCreate {
  title: string;
  location?: string;
  date?: string;
  image_url?: string;
  alt_text?: string;
  content?: string;
}

export interface PostUpdate {
  title?: string;
  location?: string;
  date?: string;
  image_url?: string;
  alt_text?: string;
  content?: string;
}

export interface CommentCreate {
  post_id: string;
  content: string;
}

export interface ReviewCreate {
  equipment_id: string;
  rating: 1 | 2 | 3 | 4 | 5;
  comment?: string;
}

export interface PreferencesUpdate {
  notifications_enabled?: boolean;
  safety_alerts?: boolean;
  units?: UnitSystem;
  auto_summary?: boolean;
}

// ============================================
// 查询响应类型
// ============================================

export interface PaginatedResponse<T> {
  data: T[];
  count: number;
  hasMore: boolean;
}

export interface ProfileStats {
  followers_count: number;
  following_count: number;
  posts_count: number;
}
```

### 关键数据库操作

```typescript
// ============================================
// 服务接口定义
// ============================================

interface SupabaseService {
  // ==================
  // 认证
  // ==================
  
  /** 使用邮箱和密码注册新用户 */
  signUp(email: string, password: string, fullName: string): Promise<AuthResponse>;
  
  /** 使用邮箱和密码登录 */
  signIn(email: string, password: string): Promise<AuthResponse>;
  
  /** 登出当前用户 */
  signOut(): Promise<void>;
  
  /** 获取当前已认证用户 */
  getCurrentUser(): Promise<User | null>;

  // ==================
  // 档案
  // ==================
  
  /** 通过用户 ID 获取档案 */
  getProfile(userId: string): Promise<Profile>;
  
  /** 获取当前用户的档案 */
  getMyProfile(): Promise<Profile>;
  
  /** 更新当前用户的档案 */
  updateProfile(updates: ProfileUpdate): Promise<Profile>;
  
  /** 获取档案统计数据（粉丝数、关注数、帖子数） */
  getProfileStats(userId: string): Promise<ProfileStats>;
  
  /** 检查当前用户是否正在关注某档案 */
  isFollowing(userId: string): Promise<boolean>;

  // ==================
  // 帖子
  // ==================
  
  /** 获取带作者信息的分页社区动态帖子 */
  getFeedPosts(page: number, limit: number): Promise<PaginatedResponse<PostWithAuthor>>;
  
  /** 获取特定用户的帖子 */
  getUserPosts(userId: string, page: number, limit: number): Promise<PaginatedResponse<Post>>;
  
  /** 通过 ID 获取单个帖子 */
  getPost(postId: string): Promise<PostWithAuthor>;
  
  /** 创建新帖子 */
  createPost(post: PostCreate): Promise<Post>;
  
  /** 更新现有帖子 */
  updatePost(postId: string, updates: PostUpdate): Promise<Post>;
  
  /** 删除帖子 */
  deletePost(postId: string): Promise<void>;

  // ==================
  // 点赞
  // ==================
  
  /** 点赞帖子 */
  likePost(postId: string): Promise<void>;
  
  /** 取消点赞帖子 */
  unlikePost(postId: string): Promise<void>;
  
  /** 检查当前用户是否已点赞帖子 */
  hasLikedPost(postId: string): Promise<boolean>;
  
  /** 获取多个帖子的点赞状态（批量） */
  getLikeStatuses(postIds: string[]): Promise<Record<string, boolean>>;

  // ==================
  // 评论
  // ==================
  
  /** 获取帖子的评论 */
  getPostComments(postId: string): Promise<CommentWithAuthor[]>;
  
  /** 为帖子添加评论 */
  createComment(comment: CommentCreate): Promise<Comment>;
  
  /** 删除评论 */
  deleteComment(commentId: string): Promise<void>;

  // ==================
  // 关注
  // ==================
  
  /** 关注用户 */
  followUser(userId: string): Promise<void>;
  
  /** 取消关注用户 */
  unfollowUser(userId: string): Promise<void>;
  
  /** 获取用户的粉丝 */
  getFollowers(userId: string): Promise<Profile[]>;
  
  /** 获取用户正在关注的人 */
  getFollowing(userId: string): Promise<Profile[]>;

  // ==================
  // 装备
  // ==================
  
  /** 获取所有装备，可选按类别筛选 */
  getEquipment(category?: string): Promise<Equipment[]>;
  
  /** 通过 ID 获取带评价的装备详情 */
  getEquipmentDetail(equipmentId: string): Promise<EquipmentWithReviews>;
  
  /** 为装备添加评价 */
  createReview(review: ReviewCreate): Promise<EquipmentReview>;

  // ==================
  // 购物车
  // ==================
  
  /** 获取当前用户的购物车项 */
  getCartItems(): Promise<CartItemWithEquipment[]>;
  
  /** 添加商品到购物车 */
  addToCart(equipmentId: string, quantity?: number): Promise<CartItem>;
  
  /** 更新购物车项数量 */
  updateCartItem(cartItemId: string, quantity: number): Promise<CartItem>;
  
  /** 从购物车移除商品 */
  removeFromCart(cartItemId: string): Promise<void>;
  
  /** 清空整个购物车 */
  clearCart(): Promise<void>;

  // ==================
  // 通知
  // ==================
  
  /** 获取当前用户的通知 */
  getNotifications(): Promise<Notification[]>;
  
  /** 将通知标记为已读 */
  markNotificationRead(notificationId: string): Promise<void>;
  
  /** 将所有通知标记为已读 */
  markAllNotificationsRead(): Promise<void>;
  
  /** 获取未读通知数量 */
  getUnreadCount(): Promise<number>;

  // ==================
  // 偏好设置
  // ==================
  
  /** 获取当前用户的偏好设置 */
  getPreferences(): Promise<UserPreferences>;
  
  /** 更新当前用户的偏好设置 */
  updatePreferences(updates: PreferencesUpdate): Promise<UserPreferences>;

  // ==================
  // 实时订阅
  // ==================
  
  /** 订阅新通知 */
  subscribeToNotifications(callback: (notification: Notification) => void): RealtimeChannel;
  
  /** 订阅帖子更新（点赞、评论） */
  subscribeToPostUpdates(postId: string, callback: (post: Post) => void): RealtimeChannel;
  
  /** 取消订阅频道 */
  unsubscribe(channel: RealtimeChannel): void;

  // ==================
  // 存储
  // ==================
  
  /** 上传头像图片 */
  uploadAvatar(file: File): Promise<string>;
  
  /** 上传帖子图片 */
  uploadPostImage(file: File): Promise<string>;
  
  /** 删除已上传的文件 */
  deleteFile(path: string): Promise<void>;
}
```

### 数据库函数和触发器

```sql
-- 函数：用户注册时自动创建档案
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', '探险家'));
  
  INSERT INTO public.user_preferences (id)
  VALUES (NEW.id);
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 触发器：在 auth.users 插入时执行
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- 函数：更新帖子的点赞数
CREATE OR REPLACE FUNCTION update_post_likes_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE posts SET likes_count = likes_count + 1 WHERE id = NEW.post_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE posts SET likes_count = likes_count - 1 WHERE id = OLD.post_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 触发器：更新点赞数
CREATE TRIGGER on_like_change
  AFTER INSERT OR DELETE ON likes
  FOR EACH ROW EXECUTE FUNCTION update_post_likes_count();

-- 函数：更新帖子的评论数
CREATE OR REPLACE FUNCTION update_post_comments_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE posts SET comments_count = comments_count + 1 WHERE id = NEW.post_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE posts SET comments_count = comments_count - 1 WHERE id = OLD.post_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 触发器：更新评论数
CREATE TRIGGER on_comment_change
  AFTER INSERT OR DELETE ON comments
  FOR EACH ROW EXECUTE FUNCTION update_post_comments_count();

-- 函数：新粉丝时创建通知
CREATE OR REPLACE FUNCTION notify_new_follower()
RETURNS TRIGGER AS $$
DECLARE
  follower_name TEXT;
BEGIN
  SELECT name INTO follower_name FROM profiles WHERE id = NEW.follower_id;
  
  INSERT INTO notifications (user_id, type, title, body, icon)
  VALUES (
    NEW.following_id,
    'community',
    '新关注者',
    follower_name || ' 开始关注你了。',
    'person_add'
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 触发器：新关注时通知
CREATE TRIGGER on_new_follow
  AFTER INSERT ON follows
  FOR EACH ROW EXECUTE FUNCTION notify_new_follower();

-- 函数：更新 updated_at 时间戳
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 触发器：自动更新 updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_preferences_updated_at
  BEFORE UPDATE ON user_preferences
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

### 存储桶配置

| 桶名称 | 公开 | 允许的 MIME 类型 | 最大文件大小 |
|--------|--------|-------------------|---------------|
| `avatars` | 是 | image/jpeg, image/png, image/webp | 2MB |
| `banners` | 是 | image/jpeg, image/png, image/webp | 5MB |
| `posts` | 是 | image/jpeg, image/png, image/webp | 10MB |

### 实时配置

为以下表启用实时功能：
- `notifications` - 用于推送通知
- `posts` - 用于实时点赞/评论数更新
- `comments` - 用于实时评论动态
