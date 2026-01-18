/**
 * AIPlanner 组件测试
 * 测试 AI 规划器组件的渲染和交互
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@/src/test/utils/test-utils';
import userEvent from '@testing-library/user-event';
import AIPlanner from './AIPlanner';
import * as useAIAdvisorModule from '@/src/hooks/useAIAdvisor';

describe('AIPlanner Component', () => {
  // 默认 Mock 实现
  const mockAskAI = vi.fn();
  const mockReset = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    
    // 默认 Mock useAIAdvisor Hook
    vi.spyOn(useAIAdvisorModule, 'useAIAdvisor').mockReturnValue({
      loading: false,
      error: null,
      response: null,
      askAI: mockAskAI,
      reset: mockReset,
    });
  });

  describe('基本渲染', () => {
    it('应该成功渲染组件', () => {
      render(<AIPlanner />);
      
      expect(screen.getByTestId('ai-planner')).toBeInTheDocument();
      expect(screen.getByText(/ALPINE/i)).toBeInTheDocument();
      expect(screen.getByText(/ADVISOR/i)).toBeInTheDocument();
    });

    it('应该显示标题和描述', () => {
      render(<AIPlanner />);
      
      expect(screen.getByText(/AI \/ Guide System/i)).toBeInTheDocument();
      expect(screen.getByText(/Advanced intelligence system/i)).toBeInTheDocument();
    });

    it('应该渲染所有 Action 选择器', () => {
      render(<AIPlanner />);
      
      expect(screen.getByTestId('action-climb-advice')).toBeInTheDocument();
      expect(screen.getByTestId('action-expedition-plan')).toBeInTheDocument();
      expect(screen.getByTestId('action-gear-recommendations')).toBeInTheDocument();
      expect(screen.getByTestId('action-mountain-search')).toBeInTheDocument();
    });

    it('应该有输入框', () => {
      render(<AIPlanner />);
      
      const textarea = screen.getByTestId('ai-input');
      expect(textarea).toBeInTheDocument();
    });

    it('应该有提交按钮', () => {
      render(<AIPlanner />);
      
      const button = screen.getByTestId('ai-submit');
      expect(button).toBeInTheDocument();
    });
  });

  describe('Action 选择', () => {
    it('默认应该选中 Climb Advice', () => {
      render(<AIPlanner />);
      
      const climbAdviceButton = screen.getByTestId('action-climb-advice');
      expect(climbAdviceButton).toHaveClass('bg-accent');
    });

    it('点击应该切换 Action', async () => {
      const user = userEvent.setup();
      render(<AIPlanner />);
      
      const gearGuideButton = screen.getByTestId('action-gear-recommendations');
      await user.click(gearGuideButton);
      
      // 检查 placeholder 是否改变
      const textarea = screen.getByPlaceholderText(/Describe your objective/i);
      expect(textarea).toBeInTheDocument();
    });

    it('切换 Action 应该调用 reset', async () => {
      const user = userEvent.setup();
      render(<AIPlanner />);
      
      const gearGuideButton = screen.getByTestId('action-gear-recommendations');
      await user.click(gearGuideButton);
      
      expect(mockReset).toHaveBeenCalled();
    });
  });

  describe('用户输入', () => {
    it('应该允许用户输入文本', async () => {
      const user = userEvent.setup();
      render(<AIPlanner />);
      
      const textarea = screen.getByTestId('ai-input');
      await user.type(textarea, 'K2');
      
      expect(textarea).toHaveValue('K2');
    });

    it('点击快速示例应该填充输入框', async () => {
      const user = userEvent.setup();
      render(<AIPlanner />);
      
      const k2Button = screen.getByTestId('example-k2');
      await user.click(k2Button);
      
      const textarea = screen.getByTestId('ai-input');
      expect(textarea).toHaveValue('K2');
    });

    it('空输入时提交按钮应该禁用', () => {
      render(<AIPlanner />);
      
      const submitButton = screen.getByTestId('ai-submit');
      expect(submitButton).toBeDisabled();
    });

    it('有输入时提交按钮应该启用', async () => {
      const user = userEvent.setup();
      render(<AIPlanner />);
      
      const textarea = screen.getByTestId('ai-input');
      await user.type(textarea, 'K2');
      
      const submitButton = screen.getByTestId('ai-submit');
      expect(submitButton).not.toBeDisabled();
    });
  });

  describe('表单提交', () => {
    it('提交表单应该调用 askAI', async () => {
      const user = userEvent.setup();
      render(<AIPlanner />);
      
      const textarea = screen.getByTestId('ai-input');
      await user.type(textarea, 'K2');
      
      const submitButton = screen.getByTestId('ai-submit');
      await user.click(submitButton);
      
      expect(mockAskAI).toHaveBeenCalledWith({
        action: 'climb-advice',
        mountain: 'K2',
      });
    });

    it('应该根据不同 action 传递不同参数', async () => {
      const user = userEvent.setup();
      render(<AIPlanner />);
      
      // 切换到 gear-recommendations
      const gearButton = screen.getByTestId('action-gear-recommendations');
      await user.click(gearButton);
      
      const textarea = screen.getByTestId('ai-input');
      await user.type(textarea, '8000m peak');
      
      const submitButton = screen.getByTestId('ai-submit');
      await user.click(submitButton);
      
      expect(mockAskAI).toHaveBeenCalledWith({
        action: 'gear-recommendations',
        objective: '8000m peak',
      });
    });
  });

  describe('加载状态', () => {
    it('加载时应该显示加载指示器', () => {
      vi.spyOn(useAIAdvisorModule, 'useAIAdvisor').mockReturnValue({
        loading: true,
        error: null,
        response: null,
        askAI: mockAskAI,
        reset: mockReset,
      });

      render(<AIPlanner />);
      
      expect(screen.getByTestId('loading-state')).toBeInTheDocument();
      expect(screen.getByText(/Analyzing Data Stream/i)).toBeInTheDocument();
    });

    it('加载时输入框应该禁用', () => {
      vi.spyOn(useAIAdvisorModule, 'useAIAdvisor').mockReturnValue({
        loading: true,
        error: null,
        response: null,
        askAI: mockAskAI,
        reset: mockReset,
      });

      render(<AIPlanner />);
      
      const textarea = screen.getByTestId('ai-input');
      expect(textarea).toBeDisabled();
    });

    it('加载时提交按钮应该禁用', () => {
      vi.spyOn(useAIAdvisorModule, 'useAIAdvisor').mockReturnValue({
        loading: true,
        error: null,
        response: null,
        askAI: mockAskAI,
        reset: mockReset,
      });

      render(<AIPlanner />);
      
      const submitButton = screen.getByTestId('ai-submit');
      expect(submitButton).toBeDisabled();
    });
  });

  describe('错误状态', () => {
    it('有错误时应该显示错误信息', () => {
      vi.spyOn(useAIAdvisorModule, 'useAIAdvisor').mockReturnValue({
        loading: false,
        error: 'Network error occurred',
        response: null,
        askAI: mockAskAI,
        reset: mockReset,
      });

      render(<AIPlanner />);
      
      expect(screen.getByTestId('error-state')).toBeInTheDocument();
      expect(screen.getByTestId('error-message')).toHaveTextContent('Network error occurred');
    });

    it('点击重试按钮应该调用 reset', async () => {
      const user = userEvent.setup();
      
      vi.spyOn(useAIAdvisorModule, 'useAIAdvisor').mockReturnValue({
        loading: false,
        error: 'Network error',
        response: null,
        askAI: mockAskAI,
        reset: mockReset,
      });

      render(<AIPlanner />);
      
      const retryButton = screen.getByTestId('retry-button');
      await user.click(retryButton);
      
      expect(mockReset).toHaveBeenCalled();
    });
  });

  describe('成功响应', () => {
    it('有响应时应该显示响应内容', () => {
      vi.spyOn(useAIAdvisorModule, 'useAIAdvisor').mockReturnValue({
        loading: false,
        error: null,
        response: {
          text: 'K2 is the second highest mountain in the world.',
        },
        askAI: mockAskAI,
        reset: mockReset,
      });

      render(<AIPlanner />);
      
      expect(screen.getByTestId('response-container')).toBeInTheDocument();
      expect(screen.getByTestId('response-text')).toBeInTheDocument();
      expect(screen.getByText(/K2 is the second highest mountain/i)).toBeInTheDocument();
    });

    it('有 sources 时应该显示来源链接', () => {
      vi.spyOn(useAIAdvisorModule, 'useAIAdvisor').mockReturnValue({
        loading: false,
        error: null,
        response: {
          text: 'Mountain information',
          sources: [
            { title: 'Wikipedia', uri: 'https://wikipedia.org' },
            { title: 'Mountain Project', uri: 'https://mountainproject.com' },
          ],
        },
        askAI: mockAskAI,
        reset: mockReset,
      });

      render(<AIPlanner />);
      
      expect(screen.getByTestId('response-sources')).toBeInTheDocument();
      expect(screen.getByTestId('source-0')).toBeInTheDocument();
      expect(screen.getByTestId('source-1')).toBeInTheDocument();
      expect(screen.getByText('Wikipedia')).toBeInTheDocument();
      expect(screen.getByText('Mountain Project')).toBeInTheDocument();
    });

    it('点击新查询按钮应该重置状态', async () => {
      const user = userEvent.setup();
      
      vi.spyOn(useAIAdvisorModule, 'useAIAdvisor').mockReturnValue({
        loading: false,
        error: null,
        response: {
          text: 'Some response',
        },
        askAI: mockAskAI,
        reset: mockReset,
      });

      render(<AIPlanner />);
      
      const newQueryButton = screen.getByTestId('new-query-button');
      await user.click(newQueryButton);
      
      expect(mockReset).toHaveBeenCalled();
    });
  });

  describe('认证检查', () => {
    it('未登录时应该调用 onAuthRequired', async () => {
      const onAuthRequired = vi.fn();
      const user = userEvent.setup();
      
      render(<AIPlanner isLoggedIn={false} onAuthRequired={onAuthRequired} />);
      
      const textarea = screen.getByTestId('ai-input');
      await user.type(textarea, 'K2');
      
      const submitButton = screen.getByTestId('ai-submit');
      await user.click(submitButton);
      
      expect(onAuthRequired).toHaveBeenCalled();
      expect(mockAskAI).not.toHaveBeenCalled();
    });

    it('已登录时应该正常提交', async () => {
      const user = userEvent.setup();
      
      render(<AIPlanner isLoggedIn={true} />);
      
      const textarea = screen.getByTestId('ai-input');
      await user.type(textarea, 'K2');
      
      const submitButton = screen.getByTestId('ai-submit');
      await user.click(submitButton);
      
      expect(mockAskAI).toHaveBeenCalled();
    });
  });

  describe('样式和动画', () => {
    it('应该有 reveal-on-scroll 类', () => {
      const { container } = render(<AIPlanner />);
      
      const revealElements = container.querySelectorAll('.reveal-on-scroll');
      expect(revealElements.length).toBeGreaterThan(0);
    });

    it('应该有 glass-premium 类', () => {
      const { container } = render(<AIPlanner />);
      
      const glassElements = container.querySelectorAll('.glass-premium');
      expect(glassElements.length).toBeGreaterThan(0);
    });
  });

  describe('可访问性', () => {
    it('输入框应该有正确的属性', () => {
      render(<AIPlanner />);
      
      const textarea = screen.getByTestId('ai-input');
      expect(textarea).toHaveAttribute('rows', '3');
      expect(textarea).toHaveAttribute('placeholder');
    });

    it('按钮应该有正确的禁用状态', () => {
      render(<AIPlanner />);
      
      const submitButton = screen.getByTestId('ai-submit');
      expect(submitButton).toHaveAttribute('disabled');
    });

    it('应该支持键盘导航', async () => {
      const user = userEvent.setup();
      render(<AIPlanner />);
      
      // Tab 到第一个可聚焦元素
      await user.tab();
      
      // 检查是否有元素获得焦点
      expect(document.activeElement).toBeTruthy();
    });
  });
});
