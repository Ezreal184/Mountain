# Alpine Explorer - 测试环境设置指南

## 📦 步骤 1: 安装依赖

运行以下命令安装所有必要的测试依赖：

```bash
npm install -D vitest @vitest/ui jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event happy-dom
```

### 依赖说明

- **vitest**: 快速的单元测试框架（Vite 原生支持）
- **@vitest/ui**: Vitest 的可视化测试界面
- **jsdom**: DOM 环境模拟（用于测试 React 组件）
- **happy-dom**: 更快的 DOM 环境替代方案（可选）
- **@testing-library/react**: React 组件测试工具
- **@testing-library/jest-dom**: 额外的 DOM 断言匹配器
- **@testing-library/user-event**: 模拟用户交互

## 📋 步骤 2: 更新 package.json

在 `package.json` 的 `scripts` 中添加测试命令：

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "test": "vitest",
    "test:ui": "vitest --ui",
    "test:run": "vitest run",
    "test:coverage": "vitest run --coverage"
  }
}
```

## 🚀 运行测试

```bash
# 运行测试（watch 模式）
npm test

# 运行测试（单次运行）
npm run test:run

# 运行测试（UI 界面）
npm run test:ui

# 运行测试（生成覆盖率报告）
npm run test:coverage
```

## 📁 测试文件结构

```
src/
├── __tests__/              # 集成测试
│   └── App.test.tsx
├── components/
│   ├── AIPlanner.tsx
│   └── AIPlanner.test.tsx  # 组件单元测试
├── hooks/
│   ├── useAIAdvisor.ts
│   └── useAIAdvisor.test.ts
├── services/
│   ├── aiService.ts
│   └── aiService.test.ts
└── test/
    ├── setup.ts            # 测试环境设置
    ├── mocks/
    │   ├── supabase.ts     # Supabase mock
    │   └── handlers.ts     # MSW handlers (可选)
    └── utils/
        └── test-utils.tsx  # 测试工具函数
```

## 🎯 测试策略

### 1. 单元测试
- Hooks (useAIAdvisor)
- Services (aiService, profileService)
- 工具函数

### 2. 组件测试
- UI 组件渲染
- 用户交互
- 状态管理

### 3. 集成测试
- 完整的用户流程
- API 调用
- 路由导航

### 4. E2E 测试（可选）
- 使用 Playwright 或 Cypress
- 测试完整的用户场景

## 📝 测试覆盖率目标

- **Statements**: > 80%
- **Branches**: > 75%
- **Functions**: > 80%
- **Lines**: > 80%

## 🔧 故障排查

### 问题 1: "Cannot find module '@/...'"
**解决方案**: 确保 `vitest.config.ts` 中配置了路径别名

### 问题 2: "ReferenceError: document is not defined"
**解决方案**: 确保 `environment: 'jsdom'` 已配置

### 问题 3: Supabase 相关错误
**解决方案**: 使用 mock 文件替代真实的 Supabase 客户端

## 📚 相关文档

- [Vitest 文档](https://vitest.dev/)
- [React Testing Library](https://testing-library.com/react)
- [Testing Library Best Practices](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)
