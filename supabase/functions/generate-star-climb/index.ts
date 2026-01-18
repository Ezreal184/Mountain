// Alpine Explorer - Star Climb Image Generation Edge Function
// 处理图像验证和生成（登星照片功能）

import { GoogleGenAI } from "https://esm.sh/@google/genai@1.36.0";

// CORS 头配置
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// 请求类型定义
interface RequestBody {
  action: 'validate' | 'generate';
  base64Image: string;
  prompt: string;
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
    const { action, base64Image, prompt } = body;

    if (!action || !base64Image || !prompt) {
      return new Response(
        JSON.stringify({ error: '缺少必需参数: action, base64Image, prompt' }),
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
      case 'validate':
        result = await validateStarClimbInput(ai, base64Image, prompt);
        break;

      case 'generate':
        result = await generateStarClimbImage(ai, base64Image, prompt);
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
// AI 图像处理函数
// =============================================

/**
 * 验证上传的图片中是否包含人物/动物，且描述是否与登山相关
 */
async function validateStarClimbInput(
  ai: GoogleGenAI,
  base64Image: string,
  prompt: string
): Promise<{ isValid: boolean; reason: string }> {
  try {
    // 处理 base64 图片数据
    const imageData = base64Image.includes(',') 
      ? base64Image.split(',')[1] 
      : base64Image;

    const imagePart = {
      inlineData: {
        mimeType: 'image/jpeg',
        data: imageData,
      },
    };
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash-exp',
      contents: [
        imagePart,
        { 
          text: `分析图片和描述："${prompt}"。请判断图片中是否有清晰的人物或宠物，且描述是否与登山、雪山、户外探险相关。请以 JSON 格式返回：{"isValid": boolean, "reason": "中文说明提示"}` 
        }
      ],
      config: {
        responseMimeType: "application/json"
      }
    });

    const result = JSON.parse(response.text);
    return result;
  } catch (error) {
    console.error("Validation Error:", error);
    return { 
      isValid: false, 
      reason: "系统信号波动，请稍后再试。" 
    };
  }
}

/**
 * 使用 Gemini 图像模型生成登星照片
 */
async function generateStarClimbImage(
  ai: GoogleGenAI,
  base64Image: string,
  userPrompt: string
): Promise<string> {
  try {
    // 处理 base64 图片数据
    const imageData = base64Image.includes(',') 
      ? base64Image.split(',')[1] 
      : base64Image;

    const imagePart = {
      inlineData: {
        mimeType: 'image/jpeg',
        data: imageData,
      },
    };

    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash-exp',
      contents: {
        parts: [
          imagePart,
          { 
            text: `把这张图片中的人物完美地平移/合成到这个场景中：${userPrompt}。保持人物的外貌和动作不变，背景必须是非常真实、震撼、史诗感的专业登山摄影风格，包含雪山、冰川等户外极端元素。` 
          }
        ]
      }
    });

    // 提取生成的图片
    let imageUrl = '';
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        imageUrl = `data:image/png;base64,${part.inlineData.data}`;
        break;
      }
    }

    if (!imageUrl) {
      throw new Error('未能生成图片');
    }

    return imageUrl;
  } catch (error) {
    console.error("Image Generation Error:", error);
    throw new Error('图片生成失败，请稍后重试');
  }
}
