/**
 * AI Service - 前端调用 Supabase Edge Functions
 * 替代原有的 geminiService.ts
 */

import { supabase } from '../lib/supabase';

// =============================================
// 类型定义
// =============================================

interface ClimbAdviceRequest {
  action: 'climb-advice';
  mountain: string;
}

interface ExpeditionPlanRequest {
  action: 'expedition-plan';
  mountain: string;
}

interface GearRecommendationsRequest {
  action: 'gear-recommendations';
  objective: string;
}

interface MountainSearchRequest {
  action: 'mountain-search';
  prompt: string;
}

interface NotificationSummaryRequest {
  action: 'notification-summary';
}

interface TrendingInsightsRequest {
  action: 'trending-insights';
}

interface ProfileSummaryRequest {
  action: 'profile-summary';
  stats: {
    climbs: number;
    followers: number;
  };
}

type AIRequest =
  | ClimbAdviceRequest
  | ExpeditionPlanRequest
  | GearRecommendationsRequest
  | MountainSearchRequest
  | NotificationSummaryRequest
  | TrendingInsightsRequest
  | ProfileSummaryRequest;

interface StarClimbValidateRequest {
  action: 'validate';
  base64Image: string;
  prompt: string;
}

interface StarClimbGenerateRequest {
  action: 'generate';
  base64Image: string;
  prompt: string;
}

type StarClimbRequest = StarClimbValidateRequest | StarClimbGenerateRequest;

// =============================================
// Edge Function 调用辅助函数
// =============================================

/**
 * 调用 Supabase Edge Function
 */
async function invokeEdgeFunction<T>(
  functionName: string,
  body: any
): Promise<T> {
  const { data, error } = await supabase.functions.invoke(functionName, {
    body,
  });

  if (error) {
    console.error(`Edge Function Error (${functionName}):`, error);
    throw new Error(error.message || '调用 AI 服务失败');
  }

  if (!data.success) {
    throw new Error(data.error || '未知错误');
  }

  return data.data;
}

// =============================================
// 登山建议相关 API
// =============================================

/**
 * 获取登山建议
 */
export const getClimbAdvice = async (mountain: string): Promise<string> => {
  try {
    return await invokeEdgeFunction<string>('generate-climbing-advice', {
      action: 'climb-advice',
      mountain,
    });
  } catch (error) {
    console.error('Get Climb Advice Error:', error);
    return '请确保您已经过适当的高海拔适应，并检查当地天气状况。';
  }
};

/**
 * 生成探险计划
 */
export const generateExpeditionPlan = async (mountain: string): Promise<string> => {
  try {
    return await invokeEdgeFunction<string>('generate-climbing-advice', {
      action: 'expedition-plan',
      mountain,
    });
  } catch (error) {
    console.error('Generate Expedition Plan Error:', error);
    return '由于极端天气模拟异常，请咨询当地向导获取最新路线蓝图。';
  }
};

/**
 * 获取装备建议
 */
export const getGearRecommendations = async (objective: string): Promise<string> => {
  try {
    return await invokeEdgeFunction<string>('generate-climbing-advice', {
      action: 'gear-recommendations',
      objective,
    });
  } catch (error) {
    console.error('Get Gear Recommendations Error:', error);
    return '由于信号干扰，目前无法获取详细的装备建议。建议参考标准的 8000 米级攀登装备清单。';
  }
};

/**
 * 搜索山峰信息
 */
export const searchMountains = async (
  query: string
): Promise<{ text: string; sources: any[] }> => {
  try {
    return await invokeEdgeFunction<{ text: string; sources: any[] }>(
      'generate-climbing-advice',
      {
        action: 'mountain-search',
        prompt: query,
      }
    );
  } catch (error) {
    console.error('Search Mountains Error:', error);
    throw error;
  }
};

/**
 * 获取通知摘要
 */
export const getNotificationSummary = async (): Promise<string> => {
  try {
    return await invokeEdgeFunction<string>('generate-climbing-advice', {
      action: 'notification-summary',
    });
  } catch (error) {
    console.error('Get Notification Summary Error:', error);
    return '天气警报：勃朗峰地区预计有强风。今天请保持在低海拔。记住：山永远在那里。';
  }
};

/**
 * 获取趋势洞察
 */
export const getTrendingInsights = async (): Promise<string> => {
  try {
    return await invokeEdgeFunction<string>('generate-climbing-advice', {
      action: 'trending-insights',
    });
  } catch (error) {
    console.error('Get Trending Insights Error:', error);
    return '趋势：德纳里峰的早春尝试；对低影响登山伦理的关注增加；喀喇昆仑山脉的新天气追踪技术。';
  }
};

/**
 * 生成用户资料摘要
 */
export const generateProfileSummary = async (stats: {
  climbs: number;
  followers: number;
}): Promise<string> => {
  try {
    return await invokeEdgeFunction<string>('generate-climbing-advice', {
      action: 'profile-summary',
      stats,
    });
  } catch (error) {
    console.error('Generate Profile Summary Error:', error);
    return '在世界上最具挑战性的峰峦间不断突破极限。';
  }
};

// =============================================
// 登星照片相关 API
// =============================================

/**
 * 验证上传的图片
 */
export const validateStarClimbInput = async (
  base64Image: string,
  prompt: string
): Promise<{ isValid: boolean; reason: string }> => {
  try {
    return await invokeEdgeFunction<{ isValid: boolean; reason: string }>(
      'generate-star-climb',
      {
        action: 'validate',
        base64Image,
        prompt,
      }
    );
  } catch (error) {
    console.error('Validate Star Climb Input Error:', error);
    return { isValid: false, reason: '系统信号波动，请稍后再试。' };
  }
};

/**
 * 生成登星照片
 */
export const generateStarClimbImage = async (
  base64Image: string,
  userPrompt: string
): Promise<string> => {
  try {
    return await invokeEdgeFunction<string>('generate-star-climb', {
      action: 'generate',
      base64Image,
      prompt: userPrompt,
    });
  } catch (error) {
    console.error('Generate Star Climb Image Error:', error);
    throw error;
  }
};
