# 实现计划：Alpine Explorer Supabase 后端

## 概述

本实现计划将设计文档转化为可执行的编码任务，按照增量方式构建 Supabase 后端。每个任务都建立在前一个任务的基础上，确保功能逐步集成。

## 任务

- [x] 1. 项目设置和 Supabase 初始化
  - [x] 1.1 安装 Supabase 依赖并配置客户端
    - 安装 `@supabase/supabase-js` 包
    - 创建 `alpine-explorer/services/supabase.ts` 客户端配置文件
    - 设置环境变量 `VITE_SUPABASE_URL` 和 `VITE_SUPABASE_ANON_KEY`
    - _需求: 1.1_

  - [x] 1.2 创建 TypeScript 类型定义文件
    - 创建 `alpine-explorer/types/database.ts`
    - 定义所有数据库实体接口（Profile, Post, Like, Comment, Follow, Equipment, EquipmentReview, CartItem, Notification, UserPreferences）
    - 定义输入类型和响应类型
    - _需求: 2.1, 3.1, 5.1, 6.1, 7.1_

- [x] 2. 数据库架构实现
  - [x] 2.1 创建核心表 SQL 迁移脚本
    - 创建 `alpine-explorer/supabase/migrations/001_create_tables.sql`
    - 实现 profiles、posts、likes、comments、follows 表
    - 添加所有约束、索引和外键关系
    - _需求: 2.1, 3.1, 4.1_

  - [x] 2.2 创建装备和购物车表
    - 创建 `alpine-explorer/supabase/migrations/002_equipment_tables.sql`
    - 实现 equipment、equipment_reviews、cart_items 表
    - _需求: 5.1, 5.3_

  - [x] 2.3 创建通知和偏好设置表
    - 创建 `alpine-explorer/supabase/migrations/003_notifications_preferences.sql`
    - 实现 notifications、user_preferences 表
    - _需求: 6.1, 7.1_

  - [x] 2.4 创建数据库触发器和函数
    - 创建 `alpine-explorer/supabase/migrations/004_triggers_functions.sql`
    - 实现 handle_new_user 函数（自动创建档案和偏好设置）
    - 实现 update_post_likes_count 和 update_post_comments_count 函数
    - 实现 notify_new_follower 函数
    - 实现 update_updated_at 函数
    - _需求: 1.2, 3.4, 3.6, 6.2_

- [x] 3. 行级安全策略实现
  - [x] 3.1 创建 RLS 策略 SQL 脚本
    - 创建 `alpine-explorer/supabase/migrations/005_rls_policies.sql`
    - 为所有表启用 RLS
    - 实现 profiles 的 SELECT/INSERT/UPDATE/DELETE 策略
    - 实现 posts 的 SELECT/INSERT/UPDATE/DELETE 策略
    - 实现 likes、comments、follows 的策略
    - 实现 equipment、equipment_reviews 的策略
    - 实现 cart_items、notifications、user_preferences 的策略
    - _需求: 8.1-8.9_

- [x] 4. 检查点 - 数据库架构验证
  - 确保所有迁移脚本语法正确
  - 验证表关系和约束
  - 如有问题请询问用户

- [x] 5. 认证服务实现
  - [x] 5.1 创建认证服务模块
    - 创建 `alpine-explorer/services/authService.ts`
    - 实现 signUp 函数（包含 full_name 元数据）
    - 实现 signIn 函数
    - 实现 signOut 函数
    - 实现 getCurrentUser 函数
    - 实现 onAuthStateChange 监听器
    - _需求: 1.1, 1.3, 1.4, 1.5_

  - [x] 5.2 创建认证上下文和 Hook
    - 创建 `alpine-explorer/contexts/AuthContext.tsx`
    - 实现 AuthProvider 组件
    - 实现 useAuth hook
    - 管理用户会话状态
    - _需求: 1.1-1.5_

- [x] 6. 档案服务实现
  - [x] 6.1 创建档案服务模块
    - 创建 `alpine-explorer/services/profileService.ts`
    - 实现 getProfile 函数
    - 实现 getMyProfile 函数
    - 实现 updateProfile 函数
    - 实现 getProfileStats 函数（计算粉丝数、关注数、帖子数）
    - _需求: 2.2, 2.3, 2.5, 2.6_

  - [x] 6.2 实现头像上传功能
    - 在 profileService 中添加 uploadAvatar 函数
    - 配置 avatars 存储桶
    - 处理图片压缩和格式验证
    - _需求: 2.4_

- [x] 7. 帖子服务实现
  - [x] 7.1 创建帖子服务模块
    - 创建 `alpine-explorer/services/postService.ts`
    - 实现 getFeedPosts 函数（带分页和作者信息）
    - 实现 getUserPosts 函数
    - 实现 getPost 函数
    - 实现 createPost 函数
    - 实现 updatePost 函数
    - 实现 deletePost 函数
    - _需求: 3.1, 3.2, 3.3, 3.7_

  - [x] 7.2 实现点赞功能
    - 在 postService 中添加 likePost 函数
    - 添加 unlikePost 函数
    - 添加 hasLikedPost 函数
    - 添加 getLikeStatuses 批量查询函数
    - _需求: 3.4, 3.5_

  - [x] 7.3 实现评论功能
    - 在 postService 中添加 getPostComments 函数
    - 添加 createComment 函数
    - 添加 deleteComment 函数
    - _需求: 3.6_

- [x] 8. 检查点 - 核心功能验证
  - 确保认证、档案、帖子服务正常工作
  - 验证 RLS 策略生效
  - 如有问题请询问用户

- [x] 9. 社交功能实现
  - [x] 9.1 创建关注服务模块
    - 创建 `alpine-explorer/services/followService.ts`
    - 实现 followUser 函数
    - 实现 unfollowUser 函数
    - 实现 isFollowing 函数
    - 实现 getFollowers 函数
    - 实现 getFollowing 函数
    - _需求: 4.1, 4.2, 4.4, 4.5_

- [x] 10. 装备服务实现
  - [x] 10.1 创建装备服务模块
    - 创建 `alpine-explorer/services/equipmentService.ts`
    - 实现 getEquipment 函数（支持类别筛选）
    - 实现 getEquipmentDetail 函数（包含评价）
    - 实现 createReview 函数
    - _需求: 5.1, 5.2, 5.5, 5.6_

  - [x] 10.2 实现购物车功能
    - 在 equipmentService 中添加 getCartItems 函数
    - 添加 addToCart 函数
    - 添加 updateCartItem 函数
    - 添加 removeFromCart 函数
    - 添加 clearCart 函数
    - _需求: 5.3, 5.4_

- [x] 11. 通知服务实现
  - [x] 11.1 创建通知服务模块
    - 创建 `alpine-explorer/services/notificationService.ts`
    - 实现 getNotifications 函数
    - 实现 markNotificationRead 函数
    - 实现 markAllNotificationsRead 函数
    - 实现 getUnreadCount 函数
    - _需求: 6.1, 6.5, 6.6_

- [x] 12. 偏好设置服务实现
  - [x] 12.1 创建偏好设置服务模块
    - 创建 `alpine-explorer/services/preferencesService.ts`
    - 实现 getPreferences 函数
    - 实现 updatePreferences 函数
    - _需求: 7.1, 7.2, 7.4_

- [x] 13. 实时订阅实现
  - [x] 13.1 创建实时服务模块
    - 创建 `alpine-explorer/services/realtimeService.ts`
    - 实现 subscribeToNotifications 函数
    - 实现 subscribeToPostUpdates 函数
    - 实现 unsubscribe 函数
    - _需求: 9.1, 9.2, 9.3_

- [x] 14. 检查点 - 完整功能验证
  - 确保所有服务模块正常工作
  - 验证实时订阅功能
  - 如有问题请询问用户

- [x] 15. 前端集成
  - [x] 15.1 更新 AuthView 组件
    - 集成 authService 的 signUp 和 signIn
    - 添加错误处理和加载状态
    - _需求: 1.1, 1.3, 1.5_

  - [x] 15.2 更新 App 组件
    - 集成 AuthContext
    - 使用真实的认证状态替换 mock 状态
    - _需求: 1.1-1.5_

  - [x] 15.3 更新 ProfileHero 和 EditProfileModal
    - 集成 profileService
    - 实现真实的档案数据获取和更新
    - _需求: 2.2, 2.3, 2.4_

  - [x] 15.4 更新 CommunityView 组件
    - 集成 postService 获取动态
    - 集成点赞和评论功能
    - 集成 followService 的关注功能
    - _需求: 3.3, 3.4, 3.5, 3.6, 4.1, 4.2_

  - [x] 15.5 更新 EquipmentView 组件
    - 集成 equipmentService
    - 实现真实的装备列表和详情
    - 集成购物车功能
    - _需求: 5.1, 5.2, 5.3, 5.4_

  - [x] 15.6 更新 NotificationsDrawer 组件
    - 集成 notificationService
    - 实现实时通知订阅
    - _需求: 6.1, 6.5, 6.6, 9.1_

  - [x] 15.7 更新 PreferencesModal 组件
    - 集成 preferencesService
    - 实现真实的偏好设置保存
    - _需求: 7.1, 7.2_

- [x] 16. 种子数据
  - [x] 16.1 创建种子数据脚本
    - 创建 `alpine-explorer/supabase/seed.sql`
    - 添加示例装备数据
    - 添加示例帖子数据（用于演示）
    - _需求: 5.1_

- [x] 17. 最终检查点
  - 确保所有测试通过
  - 验证完整的用户流程
  - 如有问题请询问用户

## 注意事项

- 标记为 `*` 的任务为可选任务，可跳过以加快 MVP 开发
- 每个任务都引用了具体的需求以便追溯
- 检查点确保增量验证
