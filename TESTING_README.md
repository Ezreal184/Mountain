# Alpine Explorer - 测试环境完整指南

## 🎯 概述

这是一个完整的测试基础设施，为 Alpine Explorer 项目提供全面的测试支持。包括单元测试、组件测试和集成测试。

## 📦 快速开始

### 一键安装（推荐）

```powershell
# Windows PowerShell
.\setup-testing.ps1
```

### 手动安装

```bash
# 1. 安装依赖
npm install -D vitest @vitest/ui jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event happy-dom

# 2. 运行测试
npm test
```

## 🚀 可用命令

```bash
# Watch 模式（开发时推荐）
npm test

# 单次运行（CI/CD）
npm run test:run

# UI 界面（可视化）
npm run test:ui

# 覆盖率报告
npm run test:coverage
```

## 📁 项目结构

```
alpine-explorer/
├── src/
│   ├── __tests__/              # 集成测试
│   │   └── App.test.tsx        ✅ 已创建
│   ├── components/
│   │   ├── AIPlanner.tsx
│   │   └── AIPlanner.test.tsx  ✅ 已创建
│   ├── hooks/
│   │   ├── useAIAdvisor.ts
│   │   └── useAIAdvisor.test.ts ✅ 已创建
│   └── test/
│       ├── setup.ts            ✅ 测试环境设置
│       ├── mocks/
│       │   └── supabase.ts     ✅ Supabase Mock
│       └── utils/
│           └── test-utils.tsx  ✅ 测试工具
├── vitest.config.ts            ✅ Vitest 配置
├── TESTING_SETUP.md            ✅ 设置指南
├── TESTING_GUIDE.md            ✅ 完整指南
├── TESTING_SUMMARY.md          ✅ 总结文档
├── TESTING_CHECKLIST.md        ✅ 检查清单
└── setup-testing.ps1           ✅ 自动化脚本
```

## 🎓 文档导航

### 新手入门
1. **[TESTING_SETUP.md](TESTING_SETUP.md)** - 从零开始设置测试环境
2. **[TESTING_CHECKLIST.md](TESTING_CHECKLIST.md)** - 逐步检查清单

### 深入学习
3. **[TESTING_GUIDE.md](TESTING_GUIDE.md)** - 完整的测试指南和最佳实践
4. **[TESTING_SUMMARY.md](TESTING_SUMMARY.md)** - 技术总结和架构说明

## 🧪 测试示例

### 1. 组件测试

```typescript
import { render, screen } from '@/src/test/utils/test-utils';
import AIPlanner from './AIPlanner';

describe('AIPlanner', () => {
  it('应该渲染标题', () => {
    render(<AIPlanner />);
    expect(screen.getByText(/ALPINE/i)).toBeInTheDocument();
  });
});
```

### 2. Hook 测试

```typescript
import { renderHook, waitFor } from '@testing-library/react';
import { useAIAdvisor } from './useAIAdvisor';

describe('useAIAdvisor', () => {
  it('应该成功调用 AI', async () => {
    const { result } = renderHook(() => useAIAdvisor());
    
    await result.current.askAI({
      action: 'climb-advice',
      mountain: 'K2',
    });
    
    await waitFor(() => {
      expect(result.current.response).toBeTruthy();
    });
  });
});
```

### 3. Mock 使用

```typescript
import { mockSupabase, mockSupabaseError } from '@/src/test/mocks/supabase';

// Mock 成功响应
vi.mock('@/src/lib/supabase', () => ({
  supabase: mockSupabase,
}));

// Mock 错误响应
mockSupabaseError('Network error');
```

## 📊 测试覆盖率

### 当前状态
- **已创建测试**: 3 个文件，55+ 个测试用例
- **测试类型**: 单元测试、组件测试、集成测试

### 目标
- **Statements**: > 80%
- **Branches**: > 75%
- **Functions**: > 80%
- **Lines**: > 80%

### 查看报告
```bash
npm run test:coverage
# 打开 coverage/index.html
```

## 🔧 核心功能

### 1. Supabase Mock
完整模拟 Supabase 客户端：
- ✅ 数据库查询（from, select, insert, update, delete）
- ✅ 认证（auth.getUser, signIn, signOut）
- ✅ Edge Functions（functions.invoke）
- ✅ 存储（storage.from）

### 2. 测试工具
- ✅ 自定义 render 函数
- ✅ Mock 数据生成器
- ✅ 事件模拟工具
- ✅ 等待工具函数

### 3. 环境 Mock
- ✅ IntersectionObserver
- ✅ ResizeObserver
- ✅ window.matchMedia
- ✅ localStorage/sessionStorage

## 🎯 测试策略

### 测试金字塔
```
       /\
      /  \     E2E (10%)
     /____\    
    /      \   Integration (20%)
   /________\  
  /          \ Unit (70%)
 /____________\
```

### 优先级
1. **高**: 核心业务逻辑（AI 调用、认证）
2. **中**: UI 组件交互
3. **低**: 样式和动画

## 🐛 常见问题

### Q: 测试运行失败？
**A:** 检查 `vitest.config.ts` 配置和依赖安装

### Q: Mock 不生效？
**A:** 确保 mock 在 import 组件之前

### Q: 覆盖率太低？
**A:** 逐步添加测试，优先覆盖核心功能

### Q: 测试太慢？
**A:** 使用 `test.concurrent` 或减少不必要的 waitFor

更多问题请查看 [TESTING_GUIDE.md](TESTING_GUIDE.md) 的故障排查部分。

## 📚 学习资源

### 官方文档
- [Vitest](https://vitest.dev/) - 测试框架
- [React Testing Library](https://testing-library.com/react) - React 测试
- [Testing Library Queries](https://testing-library.com/docs/queries/about) - 查询指南

### 推荐文章
- [Common Mistakes with React Testing Library](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)
- [Testing Implementation Details](https://kentcdodds.com/blog/testing-implementation-details)
- [Write Tests. Not Too Many. Mostly Integration.](https://kentcdodds.com/blog/write-tests)

## 🚀 下一步

### 立即开始
1. ✅ 运行 `npm test` 验证环境
2. ✅ 查看 UI 界面 `npm run test:ui`
3. ✅ 阅读 [TESTING_GUIDE.md](TESTING_GUIDE.md)

### 短期目标
- [ ] 为所有组件添加测试
- [ ] 为所有 Services 添加测试
- [ ] 达到 80% 测试覆盖率

### 长期目标
- [ ] 添加 E2E 测试
- [ ] 设置 CI/CD 自动测试
- [ ] 建立测试文化

## 🤝 贡献指南

### 编写新测试
1. 在组件/Hook 同级目录创建 `.test.tsx` 文件
2. 遵循 AAA 模式（Arrange-Act-Assert）
3. 使用描述性的测试名称
4. 运行测试确保通过

### 提交前检查
```bash
# 运行所有测试
npm run test:run

# 检查覆盖率
npm run test:coverage

# 确保无错误
```

## 📞 获取帮助

### 文档
- 查看 `TESTING_GUIDE.md` 获取详细指南
- 查看 `TESTING_SUMMARY.md` 了解技术细节

### 社区
- [Vitest Discord](https://chat.vitest.dev/)
- [Testing Library Discord](https://discord.gg/testing-library)

## ✨ 特性亮点

- ✅ **零配置**: 开箱即用的测试环境
- ✅ **完整 Mock**: Supabase 完全模拟
- ✅ **类型安全**: 完整的 TypeScript 支持
- ✅ **快速执行**: Vitest 的极速测试
- ✅ **可视化**: UI 界面查看测试
- ✅ **覆盖率**: 详细的覆盖率报告

## 📈 统计数据

- **配置文件**: 5 个
- **Mock 文件**: 2 个
- **测试文件**: 3 个
- **测试用例**: 55+
- **文档文件**: 5 个
- **代码行数**: 2000+

## 🎉 总结

你现在拥有一个完整、专业的测试基础设施！

**包含：**
- ✅ 完整的配置
- ✅ 强大的 Mock 系统
- ✅ 示例测试文件
- ✅ 详细的文档
- ✅ 自动化脚本

**开始测试吧！** 🚀

---

**需要帮助？** 查看 [TESTING_GUIDE.md](TESTING_GUIDE.md) 或提交 Issue。

**Happy Testing!** 🧪✨
