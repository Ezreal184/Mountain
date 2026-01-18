/**
 * useAIAdvisor Hook
 * 管理与 AI 顾问的交互状态和 Edge Function 调用
 */

import { useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';

// =============================================
// 类型定义
// =============================================

export type AIAction =
  | 'climb-advice'
  | 'expedition-plan'
  | 'gear-recommendations'
  | 'mountain-search'
  | 'notification-summary'
  | 'trending-insights'
  | 'profile-summary';

interface AIRequestParams {
  action: AIAction;
  mountain?: string;
  objective?: string;
  prompt?: string;
  stats?: {
    climbs: number;
    followers: number;
  };
}

interface AIResponse {
  text?: string;
  sources?: Array<{
    title: string;
    uri: string;
  }>;
}

interface UseAIAdvisorReturn {
  loading: boolean;
  error: string | null;
  response: AIResponse | null;
  askAI: (params: AIRequestParams) => Promise<void>;
  reset: () => void;
}

// =============================================
// Hook 实现
// =============================================

export const useAIAdvisor = (): UseAIAdvisorReturn => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [response, setResponse] = useState<AIResponse | null>(null);

  /**
   * 调用 AI Edge Function
   */
  const askAI = useCallback(async (params: AIRequestParams) => {
    setLoading(true);
    setError(null);
    setResponse(null);

    try {
      // 调用 Supabase Edge Function
      const { data, error: invokeError } = await supabase.functions.invoke(
        'generate-climbing-advice',
        {
          body: params,
        }
      );

      if (invokeError) {
        throw new Error(invokeError.message || '调用 AI 服务失败');
      }

      if (!data.success) {
        throw new Error(data.error || '未知错误');
      }

      // 处理响应数据
      const result = data.data;
      
      // 如果是 mountain-search，返回包含 sources 的对象
      if (params.action === 'mountain-search' && typeof result === 'object') {
        setResponse({
          text: result.text,
          sources: result.sources || [],
        });
      } else {
        // 其他 action 返回纯文本
        setResponse({
          text: typeof result === 'string' ? result : JSON.stringify(result),
        });
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '未知错误';
      setError(errorMessage);
      console.error('AI Advisor Error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * 重置状态
   */
  const reset = useCallback(() => {
    setLoading(false);
    setError(null);
    setResponse(null);
  }, []);

  return {
    loading,
    error,
    response,
    askAI,
    reset,
  };
};

// =============================================
// 便捷 Hook 变体
// =============================================

/**
 * 专门用于获取登山建议的 Hook
 */
export const useClimbAdvice = () => {
  const { loading, error, response, askAI, reset } = useAIAdvisor();

  const getAdvice = useCallback(
    async (mountain: string) => {
      await askAI({ action: 'climb-advice', mountain });
    },
    [askAI]
  );

  return {
    loading,
    error,
    advice: response?.text,
    getAdvice,
    reset,
  };
};

/**
 * 专门用于生成探险计划的 Hook
 */
export const useExpeditionPlan = () => {
  const { loading, error, response, askAI, reset } = useAIAdvisor();

  const generatePlan = useCallback(
    async (mountain: string) => {
      await askAI({ action: 'expedition-plan', mountain });
    },
    [askAI]
  );

  return {
    loading,
    error,
    plan: response?.text,
    generatePlan,
    reset,
  };
};

/**
 * 专门用于搜索山峰的 Hook
 */
export const useMountainSearch = () => {
  const { loading, error, response, askAI, reset } = useAIAdvisor();

  const search = useCallback(
    async (query: string) => {
      await askAI({ action: 'mountain-search', prompt: query });
    },
    [askAI]
  );

  return {
    loading,
    error,
    result: response?.text,
    sources: response?.sources || [],
    search,
    reset,
  };
};

/**
 * 专门用于获取装备建议的 Hook
 */
export const useGearRecommendations = () => {
  const { loading, error, response, askAI, reset } = useAIAdvisor();

  const getRecommendations = useCallback(
    async (objective: string) => {
      await askAI({ action: 'gear-recommendations', objective });
    },
    [askAI]
  );

  return {
    loading,
    error,
    recommendations: response?.text,
    getRecommendations,
    reset,
  };
};
