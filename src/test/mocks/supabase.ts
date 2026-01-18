/**
 * Supabase Client Mock
 * 模拟 Supabase 客户端的所有主要功能
 */

import { vi } from 'vitest';

// =============================================
// Mock 数据类型
// =============================================

export interface MockSupabaseResponse<T = any> {
  data: T | null;
  error: any | null;
  count?: number | null;
  status?: number;
  statusText?: string;
}

export interface MockAuthResponse {
  data: {
    user: any | null;
    session: any | null;
  };
  error: any | null;
}

// =============================================
// Mock 数据存储
// =============================================

export const mockData = {
  profiles: [
    {
      id: 'user-1',
      username: 'test_climber',
      avatar_url: 'https://example.com/avatar.jpg',
      climbing_level: 'intermediate',
      bio: 'Test climber bio',
      total_climbs: 10,
      followers_count: 50,
      following_count: 30,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z',
    },
  ],
  expeditions: [
    {
      id: 'exp-1',
      user_id: 'user-1',
      title: 'K2 Expedition',
      location: 'Pakistan',
      date: '2024-06-01',
      notes: 'Test expedition',
      status: 'planning',
      difficulty: 'extreme',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z',
    },
  ],
  posts: [],
};

// =============================================
// Mock 响应生成器
// =============================================

export const createMockResponse = <T>(
  data: T | null,
  error: any | null = null
): MockSupabaseResponse<T> => ({
  data,
  error,
  status: error ? 400 : 200,
  statusText: error ? 'Bad Request' : 'OK',
});

export const createMockAuthResponse = (
  user: any | null = null,
  error: any | null = null
): MockAuthResponse => ({
  data: {
    user,
    session: user ? { access_token: 'mock-token', user } : null,
  },
  error,
});

// =============================================
// Query Builder Mock
// =============================================

export class MockQueryBuilder {
  private tableName: string;
  private selectedColumns: string = '*';
  private filters: any[] = [];
  private orderConfig: any = null;
  private limitValue: number | null = null;
  private singleMode: boolean = false;

  constructor(tableName: string) {
    this.tableName = tableName;
  }

  select(columns: string = '*') {
    this.selectedColumns = columns;
    return this;
  }

  insert(data: any) {
    const table = (mockData as any)[this.tableName];
    if (table) {
      const newItem = {
        id: `${this.tableName}-${Date.now()}`,
        ...data,
        created_at: new Date().toISOString(),
      };
      table.push(newItem);
      return this;
    }
    return this;
  }

  update(data: any) {
    return this;
  }

  delete() {
    return this;
  }

  eq(column: string, value: any) {
    this.filters.push({ type: 'eq', column, value });
    return this;
  }

  neq(column: string, value: any) {
    this.filters.push({ type: 'neq', column, value });
    return this;
  }

  gt(column: string, value: any) {
    this.filters.push({ type: 'gt', column, value });
    return this;
  }

  gte(column: string, value: any) {
    this.filters.push({ type: 'gte', column, value });
    return this;
  }

  lt(column: string, value: any) {
    this.filters.push({ type: 'lt', column, value });
    return this;
  }

  lte(column: string, value: any) {
    this.filters.push({ type: 'lte', column, value });
    return this;
  }

  like(column: string, pattern: string) {
    this.filters.push({ type: 'like', column, pattern });
    return this;
  }

  ilike(column: string, pattern: string) {
    this.filters.push({ type: 'ilike', column, pattern });
    return this;
  }

  in(column: string, values: any[]) {
    this.filters.push({ type: 'in', column, values });
    return this;
  }

  order(column: string, options?: { ascending?: boolean }) {
    this.orderConfig = { column, ascending: options?.ascending ?? true };
    return this;
  }

  limit(count: number) {
    this.limitValue = count;
    return this;
  }

  single() {
    this.singleMode = true;
    return this;
  }

  // 执行查询并返回结果
  async then(resolve: any, reject?: any) {
    try {
      let data = (mockData as any)[this.tableName] || [];

      // 应用过滤器
      this.filters.forEach((filter) => {
        data = data.filter((item: any) => {
          switch (filter.type) {
            case 'eq':
              return item[filter.column] === filter.value;
            case 'neq':
              return item[filter.column] !== filter.value;
            case 'gt':
              return item[filter.column] > filter.value;
            case 'gte':
              return item[filter.column] >= filter.value;
            case 'lt':
              return item[filter.column] < filter.value;
            case 'lte':
              return item[filter.column] <= filter.value;
            case 'like':
            case 'ilike':
              return item[filter.column]
                ?.toLowerCase()
                .includes(filter.pattern.replace(/%/g, '').toLowerCase());
            case 'in':
              return filter.values.includes(item[filter.column]);
            default:
              return true;
          }
        });
      });

      // 应用排序
      if (this.orderConfig) {
        data.sort((a: any, b: any) => {
          const aVal = a[this.orderConfig.column];
          const bVal = b[this.orderConfig.column];
          const comparison = aVal > bVal ? 1 : aVal < bVal ? -1 : 0;
          return this.orderConfig.ascending ? comparison : -comparison;
        });
      }

      // 应用限制
      if (this.limitValue) {
        data = data.slice(0, this.limitValue);
      }

      // 单条记录模式
      if (this.singleMode) {
        const result = data[0] || null;
        return resolve(createMockResponse(result, result ? null : { code: 'PGRST116' }));
      }

      return resolve(createMockResponse(data));
    } catch (error) {
      return reject ? reject(error) : resolve(createMockResponse(null, error));
    }
  }
}

// =============================================
// Auth Mock
// =============================================

export const mockAuth = {
  getUser: vi.fn().mockResolvedValue(
    createMockAuthResponse({
      id: 'user-1',
      email: 'test@example.com',
      user_metadata: { username: 'test_climber' },
    })
  ),

  getSession: vi.fn().mockResolvedValue(
    createMockAuthResponse({
      id: 'user-1',
      email: 'test@example.com',
    })
  ),

  signUp: vi.fn().mockResolvedValue(
    createMockAuthResponse({
      id: 'user-new',
      email: 'new@example.com',
    })
  ),

  signInWithPassword: vi.fn().mockResolvedValue(
    createMockAuthResponse({
      id: 'user-1',
      email: 'test@example.com',
    })
  ),

  signOut: vi.fn().mockResolvedValue({ error: null }),

  onAuthStateChange: vi.fn().mockReturnValue({
    data: { subscription: { unsubscribe: vi.fn() } },
  }),
};

// =============================================
// Functions Mock (Edge Functions)
// =============================================

export const mockFunctions = {
  invoke: vi.fn().mockImplementation((functionName: string, options?: any) => {
    const { body } = options || {};

    // 模拟 generate-climbing-advice
    if (functionName === 'generate-climbing-advice') {
      const { action, mountain, objective, prompt, stats } = body || {};

      // 模拟成功响应
      if (action === 'climb-advice' && mountain) {
        return Promise.resolve({
          data: {
            success: true,
            data: `专业建议：攀登 ${mountain} 需要充分的准备和经验。`,
          },
          error: null,
        });
      }

      if (action === 'expedition-plan' && mountain) {
        return Promise.resolve({
          data: {
            success: true,
            data: `准备期：适应训练\n营地建立：设置基地营\n冲顶日：最终攀登`,
          },
          error: null,
        });
      }

      if (action === 'gear-recommendations' && objective) {
        return Promise.resolve({
          data: {
            success: true,
            data: `装备建议：冰镐、冰爪、安全带、头盔等专业装备。`,
          },
          error: null,
        });
      }

      if (action === 'mountain-search' && prompt) {
        return Promise.resolve({
          data: {
            success: true,
            data: {
              text: `${prompt} 是一座著名的山峰，海拔 8000 米以上。`,
              sources: [
                { title: '维基百科', uri: 'https://wikipedia.org' },
              ],
            },
          },
          error: null,
        });
      }

      // 其他 actions
      return Promise.resolve({
        data: {
          success: true,
          data: 'Mock response',
        },
        error: null,
      });
    }

    // 模拟 generate-star-climb
    if (functionName === 'generate-star-climb') {
      const { action } = body || {};

      if (action === 'validate') {
        return Promise.resolve({
          data: {
            success: true,
            data: { isValid: true, reason: '图片验证通过' },
          },
          error: null,
        });
      }

      if (action === 'generate') {
        return Promise.resolve({
          data: {
            success: true,
            data: 'data:image/png;base64,mock-image-data',
          },
          error: null,
        });
      }
    }

    // 默认响应
    return Promise.resolve({
      data: { success: true, data: 'Mock function response' },
      error: null,
    });
  }),
};

// =============================================
// Storage Mock
// =============================================

export const mockStorage = {
  from: vi.fn().mockReturnValue({
    upload: vi.fn().mockResolvedValue({
      data: { path: 'mock-path/file.jpg' },
      error: null,
    }),
    download: vi.fn().mockResolvedValue({
      data: new Blob(['mock data']),
      error: null,
    }),
    remove: vi.fn().mockResolvedValue({
      data: null,
      error: null,
    }),
    getPublicUrl: vi.fn().mockReturnValue({
      data: { publicUrl: 'https://example.com/mock-file.jpg' },
    }),
  }),
};

// =============================================
// Main Supabase Client Mock
// =============================================

export const createMockSupabaseClient = () => ({
  from: (tableName: string) => new MockQueryBuilder(tableName),
  auth: mockAuth,
  functions: mockFunctions,
  storage: mockStorage,
  rpc: vi.fn().mockResolvedValue(createMockResponse(null)),
});

// 默认导出
export const mockSupabase = createMockSupabaseClient();

// =============================================
// 辅助函数：重置所有 mocks
// =============================================

export const resetAllMocks = () => {
  vi.clearAllMocks();
  
  // 重置 mock 数据
  mockData.profiles = [
    {
      id: 'user-1',
      username: 'test_climber',
      avatar_url: 'https://example.com/avatar.jpg',
      climbing_level: 'intermediate',
      bio: 'Test climber bio',
      total_climbs: 10,
      followers_count: 50,
      following_count: 30,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z',
    },
  ];
  mockData.expeditions = [];
  mockData.posts = [];
};

// =============================================
// 辅助函数：模拟错误响应
// =============================================

export const mockSupabaseError = (errorMessage: string = 'Mock error') => {
  mockFunctions.invoke.mockResolvedValueOnce({
    data: null,
    error: { message: errorMessage },
  });
};

export const mockAuthError = (errorMessage: string = 'Auth error') => {
  mockAuth.getUser.mockResolvedValueOnce(
    createMockAuthResponse(null, { message: errorMessage })
  );
};
