# Alpine Explorer - 测试环境设置检查清单

## ✅ 安装前检查

- [ ] Node.js 版本 >= 18.0.0
- [ ] npm 版本 >= 9.0.0
- [ ] 项目依赖已安装 (`npm install`)
- [ ] Git 仓库已初始化

## 📦 步骤 1: 安装测试依赖

```bash
npm install -D vitest @vitest/ui jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event happy-dom
```

**验证：**
- [ ] 所有依赖安装成功（无错误）
- [ ] `package.json` 中出现新的 devDependencies
- [ ] `node_modules` 中包含测试库

## ⚙️ 步骤 2: 验证配置文件

### 核心配置文件
- [ ] `vitest.config.ts` 存在
- [ ] `src/test/setup.ts` 存在
- [ ] `src/test/mocks/supabase.ts` 存在
- [ ] `src/test/utils/test-utils.tsx` 存在

### 测试文件
- [ ] `src/__tests__/App.test.tsx` 存在
- [ ] `src/hooks/useAIAdvisor.test.ts` 存在
- [ ] `src/components/AIPlanner.test.tsx` 存在

### 文档文件
- [ ] `TESTING_SETUP.md` 存在
- [ ] `TESTING_GUIDE.md` 存在
- [ ] `TESTING_SUMMARY.md` 存在
- [ ] `setup-testing.ps1` 存在

## 🧪 步骤 3: 运行测试

### 基本测试
```bash
npm run test:run
```

**验证：**
- [ ] 所有测试通过（绿色 ✓）
- [ ] 无错误或警告
- [ ] 测试执行时间合理（< 30 秒）

### UI 测试
```bash
npm run test:ui
```

**验证：**
- [ ] UI 界面在浏览器中打开
- [ ] 可以看到所有测试文件
- [ ] 可以点击查看测试详情

### 覆盖率测试
```bash
npm run test:coverage
```

**验证：**
- [ ] 覆盖率报告生成成功
- [ ] `coverage/` 目录已创建
- [ ] `coverage/index.html` 可以在浏览器中打开
- [ ] 覆盖率数据显示正常

## 🔍 步骤 4: 功能验证

### Mock 系统
- [ ] Supabase mock 正常工作
- [ ] Edge Functions mock 返回正确数据
- [ ] 错误模拟功能正常

### 测试工具
- [ ] `render` 函数正常工作
- [ ] `screen` 查询正常工作
- [ ] `waitFor` 异步等待正常
- [ ] `userEvent` 交互模拟正常

### 环境设置
- [ ] IntersectionObserver mock 生效
- [ ] ResizeObserver mock 生效
- [ ] localStorage mock 生效
- [ ] matchMedia mock 生效

## 📊 步骤 5: 覆盖率检查

打开 `coverage/index.html` 并验证：

- [ ] Statements 覆盖率 > 50%（初始目标）
- [ ] Branches 覆盖率 > 40%
- [ ] Functions 覆盖率 > 50%
- [ ] Lines 覆盖率 > 50%

**注意：** 初始覆盖率可能较低，这是正常的。随着添加更多测试，覆盖率会提高。

## 🎯 步骤 6: 测试质量检查

### App.test.tsx
- [ ] 基本渲染测试通过
- [ ] 用户认证测试通过
- [ ] 视图导航测试通过
- [ ] 无 console 错误

### useAIAdvisor.test.ts
- [ ] Hook 初始化测试通过
- [ ] askAI 功能测试通过
- [ ] 错误处理测试通过
- [ ] 所有 action 类型测试通过

### AIPlanner.test.tsx
- [ ] 组件渲染测试通过
- [ ] 用户交互测试通过
- [ ] 样式类测试通过
- [ ] 可访问性测试通过

## 🚀 步骤 7: CI/CD 准备（可选）

### GitHub Actions
- [ ] 创建 `.github/workflows/test.yml`
- [ ] 配置自动测试
- [ ] 配置覆盖率上传

### 示例配置
```yaml
name: Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npm run test:run
      - run: npm run test:coverage
```

## 📝 步骤 8: 文档检查

- [ ] 阅读 `TESTING_SETUP.md`
- [ ] 阅读 `TESTING_GUIDE.md`
- [ ] 理解测试最佳实践
- [ ] 了解 Mock 使用方法

## 🎓 步骤 9: 团队培训（可选）

- [ ] 分享测试文档给团队
- [ ] 演示如何运行测试
- [ ] 演示如何编写测试
- [ ] 建立测试规范

## 🔧 故障排查清单

如果遇到问题，按顺序检查：

### 依赖问题
- [ ] 删除 `node_modules` 和 `package-lock.json`
- [ ] 重新运行 `npm install`
- [ ] 检查 Node.js 版本

### 配置问题
- [ ] 检查 `vitest.config.ts` 语法
- [ ] 检查路径别名配置
- [ ] 检查 `src/test/setup.ts` 是否被加载

### 测试失败
- [ ] 查看错误消息
- [ ] 检查 Mock 是否正确
- [ ] 使用 `screen.debug()` 调试
- [ ] 查看 `TESTING_GUIDE.md` 的故障排查部分

### 性能问题
- [ ] 检查是否有无限循环
- [ ] 检查是否有内存泄漏
- [ ] 增加测试超时时间

## ✨ 完成标志

当以下所有项都完成时，测试环境设置成功：

- [x] 所有依赖已安装
- [x] 所有配置文件已创建
- [x] 所有测试文件已创建
- [ ] 所有测试通过
- [ ] 覆盖率报告生成成功
- [ ] 团队成员了解如何使用

## 🎉 下一步

测试环境设置完成后：

1. **开始编写测试**
   - 为新功能编写测试
   - 为现有功能补充测试
   - 提高测试覆盖率

2. **持续改进**
   - 定期审查测试质量
   - 更新测试文档
   - 分享测试经验

3. **集成到工作流**
   - 在 PR 前运行测试
   - 设置 CI/CD 自动测试
   - 监控测试覆盖率

---

**祝测试顺利！** 🚀

如有问题，请查看：
- `TESTING_GUIDE.md` - 详细指南
- `TESTING_SUMMARY.md` - 总结文档
- [Vitest 文档](https://vitest.dev/)
