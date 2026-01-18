/**
 * useAIAdvisor Hook 测试
 * 测试 AI 顾问 Hook 的所有功能
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useAIAdvisor, useClimbAdvice, useMountainSearch } from './useAIAdvisor';
import { mockSupabase, mockSupabaseError, resetAllMocks } from '@/src/test/mocks/supabase';

// Mock Supabase 客户端
vi.mock('@/src/lib/supabase', () => ({
  supabase: mockSupabase,
}));

describe('useAIAdvisor Hook', () => {
  beforeEach(() => {
    resetAllMocks();
  });

  describe('基本功能', () => {
    it('应该初始化为默认状态', () => {
      const { result } = renderHook(() => useAIAdvisor());

      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBeNull();
      expect(result.current.response).toBeNull();
    });

    it('应该提供 askAI 和 reset 函数', () => {
      const { result } = renderHook(() => useAIAdvisor());

      expect(typeof result.current.askAI).toBe('function');
      expect(typeof result.current.reset).toBe('function');
    });
  });

  describe('askAI 功能', () => {
    it('应该成功调用 climb-advice', async () => {
      const { result } = renderHook(() => useAIAdvisor());

      // 调用 AI
      await result.current.askAI({
        action: 'climb-advice',
        mountain: 'K2',
      });

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
        expect(result.current.error).toBeNull();
        expect(result.current.response).toBeTruthy();
        expect(result.current.response?.text).toContain('K2');
      });
    });

    it('应该在调用期间设置 loading 状态', async () => {
      const { result } = renderHook(() => useAIAdvisor());

      // 开始调用
      const promise = result.current.askAI({
        action: 'climb-advice',
        mountain: 'Everest',
      });

      // 立即检查 loading 状态
      expect(result.current.loading).toBe(true);

      // 等待完成
      await promise;

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });
    });

    it('应该处理错误响应', async () => {
      const { result } = renderHook(() => useAIAdvisor());

      // Mock 错误响应
      mockSupabaseError('Test error message');

      await result.current.askAI({
        action: 'climb-advice',
        mountain: 'K2',
      });

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
        expect(result.current.error).toBe('Test error message');
        expect(result.current.response).toBeNull();
      });
    });

    it('应该支持 expedition-plan action', async () => {
      const { result } = renderHook(() => useAIAdvisor());

      await result.current.askAI({
        action: 'expedition-plan',
        mountain: 'Matterhorn',
      });

      await waitFor(() => {
        expect(result.current.response?.text).toContain('准备期');
      });
    });

    it('应该支持 gear-recommendations action', async () => {
      const { result } = renderHook(() => useAIAdvisor());

      await result.current.askAI({
        action: 'gear-recommendations',
        objective: '8000m peak',
      });

      await waitFor(() => {
        expect(result.current.response?.text).toContain('装备');
      });
    });

    it('应该支持 mountain-search action 并返回 sources', async () => {
      const { result } = renderHook(() => useAIAdvisor());

      await result.current.askAI({
        action: 'mountain-search',
        prompt: 'Everest',
      });

      await waitFor(() => {
        expect(result.current.response?.text).toBeTruthy();
        expect(result.current.response?.sources).toBeDefined();
        expect(Array.isArray(result.current.response?.sources)).toBe(true);
      });
    });
  });

  describe('reset 功能', () => {
    it('应该重置所有状态', async () => {
      const { result } = renderHook(() => useAIAdvisor());

      // 先调用 AI
      await result.current.askAI({
        action: 'climb-advice',
        mountain: 'K2',
      });

      await waitFor(() => {
        expect(result.current.response).toBeTruthy();
      });

      // 重置
      result.current.reset();

      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBeNull();
      expect(result.current.response).toBeNull();
    });
  });
});

describe('useClimbAdvice Hook', () => {
  beforeEach(() => {
    resetAllMocks();
  });

  it('应该提供简化的 API', () => {
    const { result } = renderHook(() => useClimbAdvice());

    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
    expect(result.current.advice).toBeUndefined();
    expect(typeof result.current.getAdvice).toBe('function');
  });

  it('应该成功获取登山建议', async () => {
    const { result } = renderHook(() => useClimbAdvice());

    await result.current.getAdvice('K2');

    await waitFor(() => {
      expect(result.current.advice).toBeTruthy();
      expect(result.current.advice).toContain('K2');
    });
  });

  it('应该处理错误', async () => {
    const { result } = renderHook(() => useClimbAdvice());

    mockSupabaseError('Network error');

    await result.current.getAdvice('K2');

    await waitFor(() => {
      expect(result.current.error).toBe('Network error');
      expect(result.current.advice).toBeUndefined();
    });
  });
});

describe('useMountainSearch Hook', () => {
  beforeEach(() => {
    resetAllMocks();
  });

  it('应该提供搜索功能', () => {
    const { result } = renderHook(() => useMountainSearch());

    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
    expect(result.current.result).toBeUndefined();
    expect(result.current.sources).toEqual([]);
    expect(typeof result.current.search).toBe('function');
  });

  it('应该成功搜索山峰信息', async () => {
    const { result } = renderHook(() => useMountainSearch());

    await result.current.search('Everest');

    await waitFor(() => {
      expect(result.current.result).toBeTruthy();
      expect(result.current.sources.length).toBeGreaterThan(0);
    });
  });

  it('应该返回来源链接', async () => {
    const { result } = renderHook(() => useMountainSearch());

    await result.current.search('K2');

    await waitFor(() => {
      expect(result.current.sources).toBeDefined();
      expect(result.current.sources[0]).toHaveProperty('title');
      expect(result.current.sources[0]).toHaveProperty('uri');
    });
  });
});

describe('Hook 性能测试', () => {
  it('应该在合理时间内完成调用', async () => {
    const { result } = renderHook(() => useAIAdvisor());

    const startTime = performance.now();

    await result.current.askAI({
      action: 'climb-advice',
      mountain: 'K2',
    });

    const endTime = performance.now();

    // 应该在 5 秒内完成（包括网络延迟）
    expect(endTime - startTime).toBeLessThan(5000);
  });

  it('应该支持并发调用', async () => {
    const { result } = renderHook(() => useAIAdvisor());

    // 同时发起多个请求
    const promises = [
      result.current.askAI({ action: 'climb-advice', mountain: 'K2' }),
      result.current.askAI({ action: 'climb-advice', mountain: 'Everest' }),
    ];

    // 等待所有请求完成
    await Promise.all(promises);

    // 应该有最后一个请求的结果
    expect(result.current.response).toBeTruthy();
  });
});
