/**
 * Legacy AI Service - Temporary Placeholder
 * 
 * 这是一个临时的占位符服务，用于替代已删除的 geminiService
 * 这些函数返回模拟数据，等待迁移到 Supabase Edge Functions
 * 
 * TODO: 将这些功能迁移到 Supabase Edge Functions
 */

/**
 * 获取登山建议（占位符）
 */
export const getClimbAdvice = async (mountain: string): Promise<string> => {
  // 模拟 API 延迟
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  return `关于攀登 ${mountain} 的专业建议：
1. 确保进行充分的高海拔适应训练
2. 检查当地天气窗口，选择最佳攀登时机
3. 准备完整的技术装备和应急物资`;
};

/**
 * 验证登星照片输入（占位符）
 */
export const validateStarClimbInput = async (
  base64Image: string,
  prompt: string
): Promise<{ isValid: boolean; reason: string }> => {
  await new Promise(resolve => setTimeout(resolve, 800));
  
  // 简单验证：检查是否有图片和描述
  if (!base64Image || !prompt.trim()) {
    return {
      isValid: false,
      reason: '请上传图片并提供目标描述'
    };
  }
  
  // 检查描述是否包含登山相关关键词
  const keywords = ['山', '峰', '登', '攀', '雪', '冰川', '高原', 'mountain', 'peak', 'climb'];
  const hasKeyword = keywords.some(kw => prompt.toLowerCase().includes(kw));
  
  if (!hasKeyword) {
    return {
      isValid: false,
      reason: '描述似乎与登山主题不太相关，请提供更具体的登山场景描述'
    };
  }
  
  return {
    isValid: true,
    reason: '验证通过，准备生成图像'
  };
};

/**
 * 生成登星图片（占位符）
 */
export const generateStarClimbImage = async (
  base64Image: string,
  userPrompt: string
): Promise<string> => {
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  // 返回原图（实际应该调用 AI 图像生成）
  // TODO: 实现真实的图像生成功能
  return base64Image;
};

/**
 * 搜索山峰信息（占位符）
 */
export const searchMountains = async (
  query: string
): Promise<{ text: string; sources: Array<{ title: string; uri: string }> }> => {
  await new Promise(resolve => setTimeout(resolve, 1200));
  
  return {
    text: `关于 ${query} 的信息：这是一座具有挑战性的山峰，需要专业的登山技能和充分的准备。建议在攀登前咨询当地向导，了解最新的路线状况和天气信息。`,
    sources: [
      { title: 'Wikipedia', uri: 'https://wikipedia.org' },
      { title: 'Mountain Project', uri: 'https://mountainproject.com' }
    ]
  };
};

/**
 * 生成探险计划（占位符）
 */
export const generateExpeditionPlan = async (mountain: string): Promise<string> => {
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  return `${mountain} 探险计划：
1. 准备期（1-2周）：体能训练、装备检查、路线研究
2. 营地建立（3-5天）：逐步适应海拔、建立前进营地
3. 冲顶日：选择最佳天气窗口、早晨出发、确保安全返回`;
};

/**
 * 获取通知摘要（占位符）
 */
export const getNotificationSummary = async (): Promise<string> => {
  await new Promise(resolve => setTimeout(resolve, 800));
  
  const summaries = [
    '今日天气：阿尔卑斯山区晴朗，适合攀登。记住：安全第一，永远为下一次攀登保留体力。',
    '高山晨报：喜马拉雅地区风力减弱，冲顶窗口即将开启。保持警惕，尊重山峰。',
    '探险提示：K2 北壁有新的雪崩警报。今天是休整的好日子，山永远在那里。'
  ];
  
  return summaries[Math.floor(Math.random() * summaries.length)];
};

/**
 * 获取趋势洞察（占位符）
 */
export const getTrendingInsights = async (): Promise<string> => {
  await new Promise(resolve => setTimeout(resolve, 800));
  
  return '2024 登山趋势：环保登山理念普及、新型轻量化装备、AI 辅助路线规划技术的应用。';
};

/**
 * 生成个人资料摘要（占位符）
 */
export const generateProfileSummary = async (stats: {
  climbs: number;
  followers: number;
}): Promise<string> => {
  await new Promise(resolve => setTimeout(resolve, 800));
  
  return `${stats.climbs} 次登顶，${stats.followers} 位追随者。在世界最具挑战性的峰峦间不断突破极限。`;
};

/**
 * 获取装备建议（占位符）
 */
export const getGearRecommendations = async (objective: string): Promise<string> => {
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  return `针对 "${objective}" 的装备建议：
• 硬件：冰镐、冰爪、安全带、保护器
• 服装：防风外套、保暖层、防水裤
• 安全：头盔、头灯、急救包、通讯设备
• 其他：高能量食品、保温瓶、防晒用品`;
};

/**
 * AI 聊天（占位符）
 * 注意：这个函数需要返回一个特殊的对象结构
 */
export const chatWithAI = async (message: string): Promise<string> => {
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  const responses = [
    '作为你的大本营 AI 助手，我建议你在攀登前进行充分的体能准备。',
    '根据当前天气数据，建议推迟 2-3 天再尝试冲顶。',
    '你的装备清单看起来很完整，记得带上备用电池和应急食品。',
    '这个路线难度较高，建议与经验丰富的向导同行。',
    '高海拔环境下要特别注意水分补充和防晒。'
  ];
  
  return responses[Math.floor(Math.random() * responses.length)];
};
