# AI Planner Component - 使用指南

## 📦 组件概览

### AIPlanner
一个完整的 AI 顾问界面组件，提供登山建议、探险计划、装备推荐和山峰搜索功能。

### useAIAdvisor Hook
管理与 Supabase Edge Functions 的交互，处理加载状态、错误和响应。

## 🚀 快速开始

### 1. 基础使用

```tsx
import AIPlanner from './components/AIPlanner';

function App() {
  return (
    <AIPlanner 
      isLoggedIn={true}
      onAuthRequired={() => console.log('需要登录')}
    />
  );
}
```

### 2. 在 App.tsx 中集成

```tsx
import React, { useState } from 'react';
import AIPlanner from './components/AIPlanner';
import Header from './components/Header';

function App() {
  const [currentView, setCurrentView] = useState('ai-planner');
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const handleNavigate = (view: string) => {
    setCurrentView(view);
  };

  const handleAuthRequired = () => {
    setCurrentView('auth');
  };

  return (
    <div className="min-h-screen bg-black">
      <Header 
        onNavigate={handleNavigate}
        currentView={currentView}
        isLoggedIn={isLoggedIn}
        // ... other props
      />
      
      {currentView === 'ai-planner' && (
        <AIPlanner 
          isLoggedIn={isLoggedIn}
          onAuthRequired={handleAuthRequired}
        />
      )}
      
      {/* 其他视图 */}
    </div>
  );
}

export default App;
```

## 🎣 Hook 使用示例

### useAIAdvisor (通用 Hook)

```tsx
import { useAIAdvisor } from '../hooks/useAIAdvisor';

function MyComponent() {
  const { loading, error, response, askAI, reset } = useAIAdvisor();

  const handleGetAdvice = async () => {
    await askAI({
      action: 'climb-advice',
      mountain: 'K2'
    });
  };

  return (
    <div>
      <button onClick={handleGetAdvice} disabled={loading}>
        {loading ? 'Loading...' : 'Get Advice'}
      </button>
      
      {error && <p className="text-red-500">{error}</p>}
      
      {response && (
        <div>
          <p>{response.text}</p>
          {response.sources?.map((source, i) => (
            <a key={i} href={source.uri}>{source.title}</a>
          ))}
        </div>
      )}
    </div>
  );
}
```

### useClimbAdvice (专用 Hook)

```tsx
import { useClimbAdvice } from '../hooks/useAIAdvisor';

function ClimbAdviceCard() {
  const { loading, error, advice, getAdvice } = useClimbAdvice();

  return (
    <div className="glass-premium p-8 rounded-3xl">
      <input 
        type="text" 
        placeholder="Enter mountain name"
        onKeyPress={(e) => {
          if (e.key === 'Enter') {
            getAdvice(e.currentTarget.value);
          }
        }}
      />
      
      {loading && <div className="animate-spin">Loading...</div>}
      {error && <div className="text-red-500">{error}</div>}
      {advice && <div className="text-zinc-300">{advice}</div>}
    </div>
  );
}
```

### useMountainSearch (带来源的搜索)

```tsx
import { useMountainSearch } from '../hooks/useAIAdvisor';

function MountainSearchBox() {
  const { loading, error, result, sources, search } = useMountainSearch();

  const handleSearch = async (query: string) => {
    await search(query);
  };

  return (
    <div>
      <input 
        type="text"
        placeholder="Search mountains..."
        onKeyPress={(e) => {
          if (e.key === 'Enter') {
            handleSearch(e.currentTarget.value);
          }
        }}
      />

      {loading && <p>Searching...</p>}
      {error && <p className="text-red-500">{error}</p>}
      
      {result && (
        <>
          <div className="prose prose-invert">{result}</div>
          
          {sources.length > 0 && (
            <div className="mt-4">
              <p className="text-xs uppercase">Sources:</p>
              {sources.map((source, i) => (
                <a 
                  key={i} 
                  href={source.uri}
                  target="_blank"
                  className="text-accent hover:underline"
                >
                  {source.title}
                </a>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
```

### useExpeditionPlan

```tsx
import { useExpeditionPlan } from '../hooks/useAIAdvisor';

function ExpeditionPlanner() {
  const { loading, error, plan, generatePlan } = useExpeditionPlan();

  return (
    <div className="space-y-4">
      <button 
        onClick={() => generatePlan('Everest')}
        disabled={loading}
        className="px-8 py-4 bg-accent text-black rounded-2xl"
      >
        Generate Plan for Everest
      </button>

      {loading && <div>Generating tactical plan...</div>}
      {error && <div className="text-red-500">{error}</div>}
      
      {plan && (
        <div className="bg-white/5 p-8 rounded-3xl">
          {plan.split('\n').map((step, i) => (
            <div key={i} className="mb-4">
              <span className="text-accent font-bold">{i + 1}.</span>
              <span className="ml-4">{step}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
```

### useGearRecommendations

```tsx
import { useGearRecommendations } from '../hooks/useAIAdvisor';

function GearGuide() {
  const { loading, error, recommendations, getRecommendations } = useGearRecommendations();

  return (
    <div>
      <select 
        onChange={(e) => getRecommendations(e.target.value)}
        className="bg-white/5 rounded-2xl px-6 py-4"
      >
        <option value="">Select objective...</option>
        <option value="8000m peak">8000m Peak</option>
        <option value="ice climbing">Ice Climbing</option>
        <option value="alpine route">Alpine Route</option>
      </select>

      {loading && <div>Loading recommendations...</div>}
      {error && <div className="text-red-500">{error}</div>}
      
      {recommendations && (
        <div className="prose prose-invert mt-8">
          {recommendations}
        </div>
      )}
    </div>
  );
}
```

## 🎨 样式定制

### 自定义主题色

```tsx
// 修改 AIPlanner.tsx 中的颜色类
<button className="bg-accent hover:bg-white text-black">
  // 改为你的主题色
  <button className="bg-purple-500 hover:bg-purple-600 text-white">
```

### 自定义动画

```tsx
// 添加自定义动画类
<div className="animate-in slide-in-from-bottom-8 duration-700">
  // 你的内容
</div>
```

## 🔧 高级用法

### 1. 自定义错误处理

```tsx
const { loading, error, response, askAI } = useAIAdvisor();

const handleCustomError = async () => {
  try {
    await askAI({ action: 'climb-advice', mountain: 'K2' });
  } catch (err) {
    // 自定义错误处理
    console.error('Custom error handling:', err);
    // 显示自定义错误 UI
  }
};
```

### 2. 结合其他状态管理

```tsx
import { useAIAdvisor } from '../hooks/useAIAdvisor';
import { useAuth } from '../hooks/useAuth';

function ProtectedAIComponent() {
  const { user, isLoggedIn } = useAuth();
  const { loading, response, askAI } = useAIAdvisor();

  const handleAsk = async () => {
    if (!isLoggedIn) {
      alert('Please login first');
      return;
    }
    
    await askAI({
      action: 'profile-summary',
      stats: {
        climbs: user.totalClimbs,
        followers: user.followersCount
      }
    });
  };

  return (
    <button onClick={handleAsk}>
      Generate My Summary
    </button>
  );
}
```

### 3. 批量请求

```tsx
const { askAI } = useAIAdvisor();

const handleBatchRequests = async () => {
  const mountains = ['K2', 'Everest', 'Matterhorn'];
  
  for (const mountain of mountains) {
    await askAI({ action: 'climb-advice', mountain });
    // 处理每个响应
  }
};
```

## 📝 Props 说明

### AIPlanner Props

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `isLoggedIn` | `boolean` | No | `true` | 用户登录状态 |
| `onAuthRequired` | `() => void` | No | - | 需要认证时的回调 |

### useAIAdvisor Return

| Property | Type | Description |
|----------|------|-------------|
| `loading` | `boolean` | 加载状态 |
| `error` | `string \| null` | 错误信息 |
| `response` | `AIResponse \| null` | AI 响应数据 |
| `askAI` | `(params) => Promise<void>` | 调用 AI 的函数 |
| `reset` | `() => void` | 重置状态 |

## 🐛 故障排查

### 问题 1: "调用 AI 服务失败"

**原因**: Edge Function 未部署或环境变量未设置

**解决方案**:
```bash
# 检查 Edge Function 是否运行
supabase functions list

# 检查环境变量
supabase secrets list

# 重新部署
supabase functions deploy generate-climbing-advice
```

### 问题 2: CORS 错误

**原因**: 跨域请求被阻止

**解决方案**: 检查 Edge Function 中的 `corsHeaders` 配置

### 问题 3: 响应为空

**原因**: Gemini API Key 无效或配额用尽

**解决方案**: 检查 Gemini API Key 和使用配额

## 📚 相关文档

- [Supabase Edge Functions](https://supabase.com/docs/guides/functions)
- [React 19 Hooks](https://react.dev/reference/react)
- [Tailwind CSS](https://tailwindcss.com/docs)
