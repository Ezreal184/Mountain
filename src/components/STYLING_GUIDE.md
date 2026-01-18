# AIPlanner 组件样式指南

## ✅ 已应用的样式类

### 1. Glass Premium 效果
所有主要容器都使用 `glass-premium` 类：

```tsx
// 主容器
<div className="glass-premium p-12 lg:p-20 rounded-[4rem] relative overflow-hidden shadow-[0_30px_60px_rgba(0,0,0,0.3)]">

// Action 选择器（未选中状态）
<button className="glass-premium bg-white/5 hover:bg-white/10 ...">

// 响应显示区域
<div className="glass-premium bg-white/5 p-10 rounded-3xl">

// 来源链接
<a className="glass-premium bg-white/5 hover:bg-accent ...">

// 快速示例按钮
<button className="glass-premium bg-white/5 hover:bg-white/10 ...">
```

**效果：**
- 半透明背景：`rgba(255, 255, 255, 0.03)`
- 毛玻璃模糊：`backdrop-filter: blur(25px)`
- 细边框：`border: 1px solid rgba(255, 255, 255, 0.08)`

### 2. Reveal on Scroll 动画
所有主要区块都使用 `reveal-on-scroll` 类：

```tsx
// 标题区
<div className="reveal-on-scroll max-w-4xl">

// 主交互区
<div className="reveal-on-scroll">

// 测试页面的每个测试卡片
<div className="reveal-on-scroll glass-premium ...">
```

**效果：**
- 初始状态：`opacity: 0`, `translateY(60px)`, `blur(10px)`
- 进入视口后：`opacity: 1`, `translateY(0)`, `blur(0)`
- 过渡时间：`1.2s` 使用 `cubic-bezier(0.16, 1, 0.3, 1)` 缓动

### 3. Magnetic Button 效果
重置按钮使用 `magnetic-btn` 类：

```tsx
<button className="magnetic-btn px-8 py-4 bg-white/5 hover:bg-white hover:text-black ...">
  New Query
</button>
```

**效果：**
- 初始字距：`letter-spacing: 0.4em`
- Hover 字距：`letter-spacing: 0.6em`
- Hover 位移：`translateY(-5px)`
- Hover 颜色：背景变白，文字变黑
- 过渡时间：`0.8s` 使用自定义缓动

### 4. 扫描线动画
主容器顶部的扫描线：

```tsx
<div className="absolute top-0 left-0 w-full h-px bg-accent/20 animate-[scan_4s_linear_infinite]" />
```

**效果：**
- 从顶部到底部的扫描线
- 4 秒循环
- 中间透明度最高

### 5. 交互动画增强

#### Action 选择器
```tsx
// 选中状态
className="bg-accent text-black shadow-[0_0_30px_rgba(34,211,238,0.3)] scale-105"

// 未选中状态
className="glass-premium bg-white/5 hover:bg-white/10 text-zinc-400 hover:scale-105"

// 图标动画
className="transition-transform duration-300 group-hover:scale-110"
```

#### 提交按钮
```tsx
className="bg-accent hover:bg-white text-black rounded-2xl transition-all duration-500 hover:scale-110 active:scale-95"
```

#### 快速示例按钮
```tsx
className="glass-premium bg-white/5 hover:bg-white/10 rounded-full transition-all duration-300 hover:scale-105"
```

## 🎨 颜色方案

### 主色调
- **背景**: `bg-black` (#000000)
- **文字**: `text-white` (#FFFFFF)
- **强调色**: `text-accent` (#22d3ee - 青色)

### 透明度层级
- **玻璃效果**: `bg-white/5` (5% 白色)
- **Hover 状态**: `bg-white/10` (10% 白色)
- **边框**: `border-white/10` (10% 白色)
- **分隔线**: `border-white/5` (5% 白色)

### 文字颜色
- **主文字**: `text-white`
- **次要文字**: `text-zinc-500`
- **标签文字**: `text-zinc-600`
- **内容文字**: `text-zinc-300`
- **暗文字**: `text-zinc-800` (placeholder)

## 📐 间距和尺寸

### 容器内边距
- **小屏**: `p-12` (3rem)
- **大屏**: `lg:p-20` (5rem)

### 圆角
- **主容器**: `rounded-[4rem]` (64px)
- **卡片**: `rounded-3xl` (24px)
- **按钮**: `rounded-2xl` (16px)
- **标签**: `rounded-full`

### 阴影
- **主容器**: `shadow-[0_30px_60px_rgba(0,0,0,0.3)]`
- **选中状态**: `shadow-[0_0_30px_rgba(34,211,238,0.3)]`

## 🔤 字体样式

### 标题
```tsx
// 主标题
className="text-7xl lg:text-[10rem] font-black font-display italic uppercase tracking-tighter"

// 副标题
className="text-accent text-[10px] font-black uppercase tracking-[1em]"
```

### 按钮文字
```tsx
className="text-[10px] font-black uppercase tracking-widest"
```

### 内容文字
```tsx
className="text-xl text-zinc-500 font-light"
```

## ⚡ 过渡和动画

### 标准过渡
```tsx
className="transition-all duration-500"
```

### 快速过渡
```tsx
className="transition-all duration-300"
```

### 缓动函数
- **标准**: `cubic-bezier(0.16, 1, 0.3, 1)` (定义在 CSS 变量 `--easing`)
- **线性**: `linear` (用于扫描线)

### 缩放动画
- **Hover**: `hover:scale-105` 或 `hover:scale-110`
- **Active**: `active:scale-95`

## 🎯 响应式设计

### 断点
- **移动端**: 默认样式
- **平板**: `md:` (768px+)
- **桌面**: `lg:` (1024px+)
- **大屏**: `xl:` (1280px+)

### 网格布局
```tsx
// Action 选择器
className="grid grid-cols-2 lg:grid-cols-4 gap-4"

// 测试页面
className="grid grid-cols-1 lg:grid-cols-2 gap-8"
```

## 📝 使用建议

### 1. 保持一致性
所有新组件都应使用相同的样式类：
- 容器使用 `glass-premium`
- 区块使用 `reveal-on-scroll`
- 按钮使用 `magnetic-btn` (重要操作)

### 2. 动画层级
- **页面级**: `reveal-on-scroll` (1.2s)
- **组件级**: `transition-all duration-500`
- **交互级**: `transition-all duration-300`

### 3. 颜色使用
- 强调色 (`accent`) 仅用于：
  - 选中状态
  - 主要操作按钮
  - 重要标签
  - Hover 状态

### 4. 间距规则
- 区块间距: `space-y-48` (12rem)
- 组件间距: `space-y-8` (2rem)
- 元素间距: `gap-4` (1rem)

## 🔍 调试提示

### 检查 reveal-on-scroll 是否工作
1. 打开浏览器开发者工具
2. 查看元素是否有 `is-visible` 类
3. 检查 IntersectionObserver 是否正常运行

### 检查 glass-premium 效果
1. 确保背景是黑色 (`bg-black`)
2. 检查是否有 `backdrop-filter` 支持
3. 在 Safari 中检查 `-webkit-backdrop-filter`

### 性能优化
- 使用 `will-change: transform, opacity, filter` (已在 reveal-on-scroll 中)
- 避免过多的 `backdrop-filter` 嵌套
- 使用 `transform` 而不是 `top/left` 进行动画

## 📚 相关文件

- `index.html` - 样式定义和 IntersectionObserver 逻辑
- `src/components/AIPlanner.tsx` - 主组件
- `src/components/AITestPage.tsx` - 测试页面
- `src/components/ExploreViewUpdated.tsx` - 示例集成
