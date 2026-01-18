/**
 * 测试工具函数
 * 提供自定义的 render 函数和其他测试辅助工具
 */

import React, { ReactElement } from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { vi } from 'vitest';

// =============================================
// Mock Supabase Client
// =============================================

// 在导入任何使用 Supabase 的组件之前，先 mock Supabase
vi.mock('@/src/lib/supabase', () => ({
  supabase: {
    from: vi.fn(),
    auth: {
      getUser: vi.fn(),
      getSession: vi.fn(),
      signUp: vi.fn(),
      signInWithPassword: vi.fn(),
      signOut: vi.fn(),
      onAuthStateChange: vi.fn(),
    },
    functions: {
      invoke: vi.fn(),
    },
    storage: {
      from: vi.fn(),
    },
  },
}));

// =============================================
// 自定义 Render 函数
// =============================================

interface CustomRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  // 可以在这里添加自定义选项，例如：
  // initialState?: any;
  // route?: string;
}

/**
 * 自定义 render 函数
 * 包装了 @testing-library/react 的 render，添加了常用的 providers
 */
export function customRender(
  ui: ReactElement,
  options?: CustomRenderOptions
) {
  // 如果需要添加 Context Providers，可以在这里包装
  // const Wrapper = ({ children }: { children: React.ReactNode }) => {
  //   return (
  //     <SomeProvider>
  //       {children}
  //     </SomeProvider>
  //   );
  // };

  return render(ui, { ...options });
}

// =============================================
// 等待工具函数
// =============================================

/**
 * 等待指定时间
 */
export const wait = (ms: number = 0) =>
  new Promise((resolve) => setTimeout(resolve, ms));

/**
 * 等待直到条件为真
 */
export const waitFor = async (
  callback: () => boolean | Promise<boolean>,
  options: { timeout?: number; interval?: number } = {}
) => {
  const { timeout = 5000, interval = 50 } = options;
  const startTime = Date.now();

  while (Date.now() - startTime < timeout) {
    if (await callback()) {
      return true;
    }
    await wait(interval);
  }

  throw new Error('Timeout waiting for condition');
};

// =============================================
// Mock 数据生成器
// =============================================

export const mockUser = {
  id: 'test-user-id',
  email: 'test@example.com',
  user_metadata: {
    username: 'test_climber',
    avatar_url: 'https://example.com/avatar.jpg',
  },
};

export const mockProfile = {
  id: 'test-user-id',
  username: 'test_climber',
  avatar_url: 'https://example.com/avatar.jpg',
  climbing_level: 'intermediate' as const,
  bio: 'Test climber bio',
  total_climbs: 10,
  followers_count: 50,
  following_count: 30,
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
};

export const mockExpedition = {
  id: 'test-expedition-id',
  user_id: 'test-user-id',
  title: 'K2 Expedition',
  location: 'Pakistan',
  date: '2024-06-01',
  notes: 'Test expedition notes',
  status: 'planning' as const,
  difficulty: 'extreme' as const,
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
};

export const mockPost = {
  id: 'test-post-id',
  user_id: 'test-user-id',
  image_url: 'https://example.com/post.jpg',
  caption: 'Test post caption',
  location: 'Test location',
  likes_count: 10,
  comments_count: 5,
  created_at: '2024-01-01T00:00:00Z',
};

// =============================================
// 事件模拟工具
// =============================================

/**
 * 模拟文件上传
 */
export const createMockFile = (
  name: string = 'test.jpg',
  size: number = 1024,
  type: string = 'image/jpeg'
): File => {
  const blob = new Blob(['a'.repeat(size)], { type });
  return new File([blob], name, { type });
};

/**
 * 模拟 base64 图片
 */
export const createMockBase64Image = (): string => {
  return 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
};

// =============================================
// 断言辅助函数
// =============================================

/**
 * 检查元素是否可见
 */
export const isVisible = (element: HTMLElement): boolean => {
  return (
    element.offsetWidth > 0 &&
    element.offsetHeight > 0 &&
    window.getComputedStyle(element).visibility !== 'hidden'
  );
};

/**
 * 获取元素的计算样式
 */
export const getComputedStyles = (element: HTMLElement) => {
  return window.getComputedStyle(element);
};

// =============================================
// 导出所有工具
// =============================================

// 重新导出 @testing-library/react 的所有工具
export * from '@testing-library/react';

// 导出自定义 render 作为默认的 render
export { customRender as render };
