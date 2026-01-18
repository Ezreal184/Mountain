# Alpine Explorer - 测试运行指南

## 🚀 快速开始

### 1. 安装依赖

```bash
npm install -D vitest @vitest/ui jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event happy-dom
```

### 2. 运行测试

```bash
# Watch 模式（推荐开发时使用）
npm test

# 单次运行
npm run test:run

# UI 界面
npm run test:ui

# 生成覆盖率报告
npm run test:coverage
```

## 📁 测试文件结构

```
src/
├── __tests__/              # 集成测试
│   └── App.test.tsx        ✅ 已创建
├── components/
│   ├── AIPlanner.tsx
│   └── AIPlanner.test.tsx  ✅ 已创建
├── hooks/
│   ├── useAIAdvisor.ts
│   └── useAIAdvisor.test.ts ✅ 已创建
└── test/
    ├── setup.ts            ✅ 已创建
    ├── mocks/
    │   └── supabase.ts     ✅ 已创建
    └── utils/
        └── test-utils.tsx  ✅ 已创建
```

## 🧪 测试类型

### 1. 单元测试
测试单个函数、Hook 或组件的独立功能。

**示例：**
```typescript
// src/hooks/useAIAdvisor.test.ts
describe('useAIAdvisor Hook', () => {
  it('应该初始化为默认状态', () => {
    const { result } = renderHook(() => useAIAdvisor());
    expect(result.current.loading).toBe(false);
  });
});
```

### 2. 组件测试
测试 React 组件的渲染和用户交互。

**示例：**
```typescript
// src/components/AIPlanner.test.tsx
describe('AIPlanner Component', () => {
  it('应该成功渲染组件', () => {
    render(<AIPlanner />);
    expect(screen.getByText(/ALPINE/i)).toBeInTheDocument();
  });
});
```

### 3. 集成测试
测试多个组件或模块的协同工作。

**示例：**
```typescript
// src/__tests__/App.test.tsx
describe('App Component', () => {
  it('应该成功渲染应用而不崩溃', () => {
    const { container } = render(<App />);
    expect(container).toBeTruthy();
  });
});
```

## 🎯 编写测试的最佳实践

### 1. 测试命名
使用清晰、描述性的测试名称：

```typescript
// ✅ 好的命名
it('应该在用户点击提交按钮时调用 API', () => {});

// ❌ 不好的命名
it('测试按钮', () => {});
```

### 2. AAA 模式
遵循 Arrange-Act-Assert 模式：

```typescript
it('应该更新用户输入', async () => {
  // Arrange - 准备
  const user = userEvent.setup();
  render(<AIPlanner />);
  
  // Act - 执行
  const input = screen.getByPlaceholderText(/Enter mountain/i);
  await user.type(input, 'K2');
  
  // Assert - 断言
  expect(input).toHaveValue('K2');
});
```

### 3. 使用 Testing Library 查询优先级

优先级从高到低：
1. `getByRole` - 最推荐
2. `getByLabelText` - 表单元素
3. `getByPlaceholderText` - 输入框
4. `getByText` - 文本内容
5. `getByTestId` - 最后的选择

```typescript
// ✅ 推荐
const button = screen.getByRole('button', { name: /submit/i });

// ⚠️ 可以，但不是最佳
const button = screen.getByTestId('submit-button');
```

### 4. 避免实现细节测试

```typescript
// ❌ 测试实现细节
expect(component.state.count).toBe(1);

// ✅ 测试用户可见的行为
expect(screen.getByText('Count: 1')).toBeInTheDocument();
```

### 5. 使用 waitFor 处理异步操作

```typescript
it('应该显示加载状态', async () => {
  render(<AIPlanner />);
  
  // 触发异步操作
  fireEvent.click(screen.getByRole('button'));
  
  // 等待异步完成
  await waitFor(() => {
    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });
});
```

## 🔧 Mock 使用指南

### 1. Mock Supabase 客户端

```typescript
import { mockSupabase, mockSupabaseError } from '@/src/test/mocks/supabase';

// Mock 成功响应（默认）
vi.mock('@/src/lib/supabase', () => ({
  supabase: mockSupabase,
}));

// Mock 错误响应
mockSupabaseError('Network error');
```

### 2. Mock Edge Functions

```typescript
// 成功响应
mockSupabase.functions.invoke.mockResolvedValueOnce({
  data: { success: true, data: 'Mock response' },
  error: null,
});

// 错误响应
mockSupabase.functions.invoke.mockResolvedValueOnce({
  data: null,
  error: { message: 'Function error' },
});
```

### 3. Mock 组件

```typescript
vi.mock('@/components/Header', () => ({
  default: () => <div data-testid="header">Header</div>,
}));
```

## 📊 覆盖率报告

运行覆盖率测试：

```bash
npm run test:coverage
```

查看报告：
- 终端输出：文本格式的覆盖率摘要
- HTML 报告：`coverage/index.html`（在浏览器中打开）

### 覆盖率目标

- **Statements**: > 80%
- **Branches**: > 75%
- **Functions**: > 80%
- **Lines**: > 80%

## 🐛 调试测试

### 1. 使用 screen.debug()

```typescript
it('调试测试', () => {
  render(<AIPlanner />);
  
  // 打印整个 DOM
  screen.debug();
  
  // 打印特定元素
  screen.debug(screen.getByRole('button'));
});
```

### 2. 使用 Vitest UI

```bash
npm run test:ui
```

在浏览器中打开 `http://localhost:51204/__vitest__/`

### 3. 查看测试日志

```typescript
it('查看日志', () => {
  console.log('测试开始');
  render(<AIPlanner />);
  console.log('组件已渲染');
});
```

## 🚨 常见问题

### 问题 1: "Cannot find module '@/...'"

**解决方案**: 检查 `vitest.config.ts` 中的路径别名配置

```typescript
resolve: {
  alias: {
    '@': path.resolve(__dirname, '.'),
  },
}
```

### 问题 2: "ReferenceError: document is not defined"

**解决方案**: 确保 `vitest.config.ts` 中配置了 jsdom 环境

```typescript
test: {
  environment: 'jsdom',
}
```

### 问题 3: "IntersectionObserver is not defined"

**解决方案**: 已在 `src/test/setup.ts` 中 mock，确保该文件被加载

### 问题 4: 测试超时

**解决方案**: 增加超时时间

```typescript
it('长时间运行的测试', async () => {
  // ...
}, 10000); // 10 秒超时
```

### 问题 5: Mock 不生效

**解决方案**: 确保 mock 在导入组件之前

```typescript
// ✅ 正确顺序
vi.mock('@/src/lib/supabase', () => ({...}));
import MyComponent from './MyComponent';

// ❌ 错误顺序
import MyComponent from './MyComponent';
vi.mock('@/src/lib/supabase', () => ({...}));
```

## 📚 参考资源

- [Vitest 文档](https://vitest.dev/)
- [React Testing Library](https://testing-library.com/react)
- [Testing Library Best Practices](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)
- [Vitest UI](https://vitest.dev/guide/ui.html)

## 🎓 下一步

1. ✅ 运行现有测试确保通过
2. ⏭️ 为其他组件添加测试
3. ⏭️ 为 Services 添加测试
4. ⏭️ 提高测试覆盖率到 80%+
5. ⏭️ 添加 E2E 测试（可选）

---

**测试愉快！** 🧪✨
