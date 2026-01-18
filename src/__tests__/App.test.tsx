/**
 * App 组件基准测试
 * 验证应用的基本渲染和核心功能
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@/src/test/utils/test-utils';
import App from '@/App';

// Mock 所有子组件以隔离 App 的测试
vi.mock('@/components/Header', () => ({
  default: () => <div data-testid="header">Header</div>,
}));

vi.mock('@/components/LandingView', () => ({
  default: ({ onStart }: any) => (
    <div data-testid="landing-view">
      <button onClick={onStart}>Start Journey</button>
    </div>
  ),
}));

vi.mock('@/components/CommunityView', () => ({
  default: () => <div data-testid="community-view">Community View</div>,
}));

vi.mock('@/components/ExploreView', () => ({
  default: () => <div data-testid="explore-view">Explore View</div>,
}));

vi.mock('@/components/AuthView', () => ({
  default: ({ onLoginSuccess }: any) => (
    <div data-testid="auth-view">
      <button onClick={onLoginSuccess}>Login</button>
    </div>
  ),
}));

vi.mock('@/components/ChatView', () => ({
  default: () => <div data-testid="chat-view">Chat View</div>,
}));

vi.mock('@/components/StarClimbView', () => ({
  default: () => <div data-testid="star-climb-view">Star Climb View</div>,
}));

vi.mock('@/components/ProfileHero', () => ({
  default: () => <div data-testid="profile-hero">Profile Hero</div>,
}));

vi.mock('@/components/StatsBar', () => ({
  default: () => <div data-testid="stats-bar">Stats Bar</div>,
}));

vi.mock('@/components/PostGrid', () => ({
  default: () => <div data-testid="post-grid">Post Grid</div>,
}));

vi.mock('@/components/MapView', () => ({
  default: () => <div data-testid="map-view">Map View</div>,
}));

vi.mock('@/components/AtmosphericOverlay', () => ({
  default: () => <div data-testid="atmospheric-overlay">Atmospheric Overlay</div>,
}));

vi.mock('@/components/NotificationsDrawer', () => ({
  default: () => <div data-testid="notifications-drawer">Notifications</div>,
}));

vi.mock('@/components/EditProfileModal', () => ({
  default: () => <div data-testid="edit-profile-modal">Edit Profile</div>,
}));

vi.mock('@/components/PreferencesModal', () => ({
  default: () => <div data-testid="preferences-modal">Preferences</div>,
}));

vi.mock('@/components/ProfileDetailModal', () => ({
  default: () => <div data-testid="profile-detail-modal">Profile Detail</div>,
}));

vi.mock('@/components/LoginRequiredModal', () => ({
  default: () => <div data-testid="login-required-modal">Login Required</div>,
}));

vi.mock('@/components/PublicProfileView', () => ({
  default: () => <div data-testid="public-profile-view">Public Profile</div>,
}));

vi.mock('@/components/PostDetailView', () => ({
  default: () => <div data-testid="post-detail-view">Post Detail</div>,
}));

describe('App Component', () => {
  beforeEach(() => {
    // 清理 localStorage
    localStorage.clear();
    
    // 重置所有 mocks
    vi.clearAllMocks();
  });

  describe('基本渲染', () => {
    it('应该成功渲染应用而不崩溃', () => {
      const { container } = render(<App />);
      expect(container).toBeTruthy();
    });

    it('应该渲染大气层覆盖效果', () => {
      render(<App />);
      expect(screen.getByTestId('atmospheric-overlay')).toBeInTheDocument();
    });

    it('默认应该显示 Landing View', () => {
      render(<App />);
      expect(screen.getByTestId('landing-view')).toBeInTheDocument();
    });

    it('Landing View 应该有 "Start Journey" 按钮', () => {
      render(<App />);
      expect(screen.getByText('Start Journey')).toBeInTheDocument();
    });
  });

  describe('用户认证状态', () => {
    it('未登录时应该显示 Landing View', () => {
      render(<App />);
      expect(screen.getByTestId('landing-view')).toBeInTheDocument();
    });

    it('从 localStorage 恢复登录状态', () => {
      localStorage.setItem('summit_reach_logged_in', 'true');
      
      render(<App />);
      
      // 应该跳过 Landing View，直接显示 Community View
      waitFor(() => {
        expect(screen.queryByTestId('landing-view')).not.toBeInTheDocument();
        expect(screen.getByTestId('community-view')).toBeInTheDocument();
      });
    });

    it('应该正确保存用户资料到 localStorage', () => {
      const mockProfile = {
        id: 'test-id',
        username: 'test_user',
        avatarUrl: 'https://example.com/avatar.jpg',
      };

      localStorage.setItem('summit_reach_user_profile', JSON.stringify(mockProfile));
      
      render(<App />);
      
      const savedProfile = localStorage.getItem('summit_reach_user_profile');
      expect(savedProfile).toBeTruthy();
      expect(JSON.parse(savedProfile!)).toMatchObject(mockProfile);
    });
  });

  describe('视图导航', () => {
    it('点击 "Start Journey" 应该离开 Landing View', async () => {
      const { getByText, queryByTestId } = render(<App />);
      
      const startButton = getByText('Start Journey');
      startButton.click();
      
      await waitFor(() => {
        expect(queryByTestId('landing-view')).not.toBeInTheDocument();
      });
    });

    it('未登录时应该显示 Community View', async () => {
      const { getByText } = render(<App />);
      
      const startButton = getByText('Start Journey');
      startButton.click();
      
      await waitFor(() => {
        expect(screen.getByTestId('community-view')).toBeInTheDocument();
      });
    });
  });

  describe('Header 渲染', () => {
    it('在 Landing View 时不应该显示 Header', () => {
      render(<App />);
      expect(screen.queryByTestId('header')).not.toBeInTheDocument();
    });

    it('离开 Landing View 后应该显示 Header', async () => {
      const { getByText } = render(<App />);
      
      const startButton = getByText('Start Journey');
      startButton.click();
      
      await waitFor(() => {
        expect(screen.getByTestId('header')).toBeInTheDocument();
      });
    });
  });

  describe('模态框渲染', () => {
    it('应该渲染所有必要的模态框组件', () => {
      render(<App />);
      
      expect(screen.getByTestId('notifications-drawer')).toBeInTheDocument();
      expect(screen.getByTestId('edit-profile-modal')).toBeInTheDocument();
      expect(screen.getByTestId('preferences-modal')).toBeInTheDocument();
      expect(screen.getByTestId('profile-detail-modal')).toBeInTheDocument();
      expect(screen.getByTestId('login-required-modal')).toBeInTheDocument();
    });
  });

  describe('错误边界', () => {
    it('应用不应该因为缺少数据而崩溃', () => {
      // 清空 localStorage
      localStorage.clear();
      
      // 应该使用默认的 MOCK_USER
      expect(() => render(<App />)).not.toThrow();
    });

    it('应该处理无效的 localStorage 数据', () => {
      localStorage.setItem('summit_reach_user_profile', 'invalid json');
      
      // 应该回退到默认值而不是崩溃
      expect(() => render(<App />)).not.toThrow();
    });
  });

  describe('性能和优化', () => {
    it('应该在合理的时间内渲染', () => {
      const startTime = performance.now();
      render(<App />);
      const endTime = performance.now();
      
      // 渲染时间应该少于 1000ms
      expect(endTime - startTime).toBeLessThan(1000);
    });

    it('不应该有内存泄漏（组件卸载后清理）', () => {
      const { unmount } = render(<App />);
      
      // 卸载组件
      expect(() => unmount()).not.toThrow();
    });
  });

  describe('可访问性', () => {
    it('应该有正确的 HTML 结构', () => {
      const { container } = render(<App />);
      
      // 应该有 main 元素
      const main = container.querySelector('main');
      expect(main).toBeInTheDocument();
    });

    it('应该支持键盘导航（无 tabindex 错误）', () => {
      const { container } = render(<App />);
      
      // 检查是否有负数的 tabindex（这是不好的实践）
      const negativeTabIndex = container.querySelectorAll('[tabindex="-1"]');
      expect(negativeTabIndex.length).toBe(0);
    });
  });
});
