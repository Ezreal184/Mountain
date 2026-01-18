// Alpine Explorer - Gemini AI Edge Function
// 处理所有与登山建议相关的 AI 生成请求

import { GoogleGenAI } from "https://esm.sh/@google/genai@1.36.0";

// CORS 头配置
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// 请求类型定义
interface RequestBody {
  action: 'climb-advice' | 'expedition-plan' | 'gear-recommendations' | 'mountain-search' | 'notification-summary' | 'trending-insights' | 'profile-summary';
  prompt?: string;
  mountain?: string;
  objective?: string;
  stats?: {
    climbs: number;
    followers: number;
  };
  context?: string;
}

// 初始化 Gemini 客户端
const getGeminiClient = () => {
  const apiKey = Deno.env.get('GEMINI_API_KEY');
  
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY 环境变量未设置');
  }
  
  return new GoogleGenAI({ apiKey });
};

// 主处理函数
Deno.serve(async (req) => {
  // 处理 CORS 预检请求
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // 验证请求方法
    if (req.method !== 'POST') {
      return new Response(
        JSON.stringify({ error: '仅支持 POST 请求' }),
        {
          status: 405,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // 解析请求体
    const body: RequestBody = await req.json();
    const { action, prompt, mountain, objective, stats, context } = body;

    if (!action) {
      return new Response(
        JSON.stringify({ error: '缺少 action 参数' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // 初始化 Gemini 客户端
    const ai = getGeminiClient();
    let result: any;

    // 根据 action 类型处理不同的请求
    switch (action) {
      case 'climb-advice':
        if (!mountain) {
          throw new Error('缺少 mountain 参数');
        }
        result = await generateClimbAdvice(ai, mountain);
        break;

      case 'expedition-plan':
        if (!mountain) {
          throw new Error('缺少 mountain 参数');
        }
        result = await generateExpeditionPlan(ai, mountain);
        break;

      case 'gear-recommendations':
        if (!objective) {
          throw new Error('缺少 objective 参数');
        }
        result = await generateGearRecommendations(ai, objective);
        break;

      case 'mountain-search':
        if (!prompt) {
          throw new Error('缺少 prompt 参数');
        }
        result = await searchMountains(ai, prompt);
        break;

      case 'notification-summary':
        result = await generateNotificationSummary(ai);
        break;

      case 'trending-insights':
        result = await generateTrendingInsights(ai);
        break;

      case 'profile-summary':
        if (!stats) {
          throw new Error('缺少 stats 参数');
        }
        result = await generateProfileSummary(ai, stats);
        break;

      default:
        return new Response(
          JSON.stringify({ error: `不支持的 action: ${action}` }),
          {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
    }

    // 返回成功响应
    return new Response(
      JSON.stringify({ success: true, data: result }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('Edge Function Error:', error);
    
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : '未知错误',
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});

// =============================================
// AI 生成函数
// =============================================

/**
 * 生成登山建议
 */
async function generateClimbAdvice(ai: GoogleGenAI, mountain: string): Promise<string> {
  const response = await ai.models.generateContent({
    model: 'gemini-2.0-flash-exp',
    contents: `针对攀登 ${mountain} 提供 3 条关键的专业登山建议。请用中文回答，保持简洁。`,
  });
  
  return response.text || "请确保您已经过适当的高海拔适应，并检查当地天气状况。";
}

/**
 * 生成探险计划
 */
async function generateExpeditionPlan(ai: GoogleGenAI, mountain: string): Promise<string> {
  const response = await ai.models.generateContent({
    model: 'gemini-2.0-flash-exp',
    contents: `为攀登 ${mountain} 设计一个专业的分阶段计划。包含：1. 准备期, 2. 营地建立, 3. 冲顶日。每阶段 30 字以内，风格硬核、专业。用中文回答。`,
  });
  
  return response.text || "由于极端天气模拟异常，请咨询当地向导获取最新路线蓝图。";
}

/**
 * 生成装备建议
 */
async function generateGearRecommendations(ai: GoogleGenAI, objective: string): Promise<string> {
  const response = await ai.models.generateContent({
    model: 'gemini-2.0-flash-exp',
    contents: `针对登山目标 "${objective}"，提供一份专业的装备建议清单。包括必备的硬件、服装和安全装备。请用中文回答，保持专业且简洁。`,
  });
  
  return response.text || "由于信号干扰，目前无法获取详细的装备建议。建议参考标准的 8000 米级攀登装备清单。";
}

/**
 * 搜索山峰信息（带 Google Search）
 */
async function searchMountains(ai: GoogleGenAI, query: string): Promise<{ text: string; sources: any[] }> {
  const response = await ai.models.generateContent({
    model: 'gemini-2.0-flash-exp',
    contents: `查询关于 ${query} 的详细登山信息。包括海拔高度、难度等级和最佳攀登季节。请用中文回答。`,
    config: {
      tools: [{ googleSearch: {} }],
    },
  });

  const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
    title: chunk.web?.title || '来源',
    uri: chunk.web?.uri
  })).filter((s: any) => s.uri) || [];

  return {
    text: response.text || "未找到相关信息",
    sources: sources
  };
}

/**
 * 生成通知摘要
 */
async function generateNotificationSummary(ai: GoogleGenAI): Promise<string> {
  const response = await ai.models.generateContent({
    model: 'gemini-2.0-flash-exp',
    contents: "为一名专业登山者生成一段约 30 字的"高山晨报"。包含一个模拟的阿尔卑斯山天气预警和一条励志建议。请用中文回答。",
  });
  
  return response.text || "天气警报：勃朗峰地区预计有强风。今天请保持在低海拔。记住：山永远在那里。";
}

/**
 * 生成趋势洞察
 */
async function generateTrendingInsights(ai: GoogleGenAI): Promise<string> {
  const response = await ai.models.generateContent({
    model: 'gemini-2.0-flash-exp',
    contents: "简要总结 2024 年全球登山界的 3 个热门话题或安全警示。请用中文回答，保持简洁。",
  });
  
  return response.text || "趋势：德纳里峰的早春尝试；对低影响登山伦理的关注增加；喀喇昆仑山脉的新天气追踪技术。";
}

/**
 * 生成用户资料摘要
 */
async function generateProfileSummary(ai: GoogleGenAI, stats: { climbs: number; followers: number }): Promise<string> {
  const response = await ai.models.generateContent({
    model: 'gemini-2.0-flash-exp',
    contents: `为一名拥有 ${stats.climbs} 次登顶记录和 ${stats.followers} 名关注者的登山者生成一句专业的登山座右铭。请用中文回答。`,
  });
  
  return response.text || "在世界上最具挑战性的峰峦间不断突破极限。";
}
