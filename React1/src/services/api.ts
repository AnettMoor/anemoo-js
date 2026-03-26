import type {
  Login,
  Register,
  JwtResponse,
  RefreshTokenModel,
  TodoTask,
  TodoTaskCreate,
  TodoCategory,
  TodoCategoryCreate,
  TodoCategoryEdit,
  TodoPriority,
  TodoPriorityCreate,
  TodoPriorityEdit,
  Message,
} from '@/types';

const API_VERSION = '1';
const API_BASE = `/api/v${API_VERSION}`;

/**
 * API Service - handles all HTTP requests to the backend
 * Base URL: /api/v1
 */
class ApiService {
  private refreshTokenCallback: (() => Promise<boolean>) | null = null;

  // Set callback for token refresh (called by auth store)
  setRefreshTokenCallback(callback: () => Promise<boolean>): void {
    this.refreshTokenCallback = callback;
  }

  private getHeaders(): HeadersInit {
    const token = typeof window !== 'undefined' ? localStorage.getItem('jwt_token') : null;
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }

  private getAuthHeaders(): HeadersInit {
    return this.getHeaders();
  }

  // Helper method to make authenticated requests with automatic token refresh
  private async authenticatedFetch<T>(
    url: string,
    options: RequestInit,
    retryCount = 0
  ): Promise<T> {
    const response = await fetch(url, {
      ...options,
      headers: this.getAuthHeaders(),
    });

    if (response.status === 401 && retryCount === 0 && this.refreshTokenCallback) {
      console.log('Token expired, attempting refresh...');
      const refreshed = await this.refreshTokenCallback();
      if (refreshed) {
        console.log('Token refreshed, retrying request...');
        return this.authenticatedFetch<T>(url, options, retryCount + 1);
      }
    }

    return this.handleResponse<T>(response);
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    // Handle empty responses (204 No Content)
    if (response.status === 204) {
      return undefined as T;
    }
    
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      return response.json() as Promise<T>;
    }
    
    return undefined as T;
  }

  // ==================== Account / Auth ====================

  /**
   * POST /api/v{version}/Account/Login
   */
  async login(credentials: Login): Promise<JwtResponse> {
    const response = await fetch(`${API_BASE}/Account/Login`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(credentials),
    });
    
    // Handle error responses
    if (!response.ok) {
      const responseText = await response.text();
      try {
        const errorData = JSON.parse(responseText);
        throw new Error(errorData.detail || errorData.title || errorData.message || JSON.stringify(errorData));
      } catch (parseErr) {
        throw new Error(responseText || `HTTP ${response.status}: ${response.statusText}`);
      }
    }
    
    return this.handleResponse<JwtResponse>(response);
  }

  /**
   * POST /api/v{version}/Account/Register
   */
  async register(data: Register): Promise<Message> {
    console.log('Register request:', JSON.stringify(data));
    
    const response = await fetch(`${API_BASE}/Account/Register`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });
    
    console.log('Register response status:', response.status);
    console.log('Register response statusText:', response.statusText);
    console.log('Register response headers:', Object.fromEntries(response.headers.entries()));
    const responseText = await response.text();
    console.log('Register response body length:', responseText.length);
    console.log('Register response body:', responseText);
    
    if (!response.ok) {
      // Try to parse as JSON even on error
      try {
        const errorData = JSON.parse(responseText);
        throw new Error(errorData.detail || errorData.title || JSON.stringify(errorData));
      } catch (parseErr) {
        throw new Error(responseText || `HTTP ${response.status}: ${response.statusText}`);
      }
    }
    
    // Handle empty responses (204 No Content)
    if (response.status === 204) {
      return { messages: [] } as Message;
    }
    
    if (!responseText) {
      return { messages: ['Registration successful'] } as Message;
    }
    
    return JSON.parse(responseText) as Message;
  }

  /**
   * POST /api/v{version}/Account/RefreshToken
   */
  async refreshToken(model: RefreshTokenModel): Promise<JwtResponse> {
    const response = await fetch(`${API_BASE}/Account/RefreshToken`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(model),
    });
    return this.handleResponse<JwtResponse>(response);
  }

  // ==================== TodoCategories ====================

  /**
   * GET /api/v{version}/TodoCategories
   */
  async getTodoCategories(): Promise<TodoCategory[]> {
    return this.authenticatedFetch<TodoCategory[]>(`${API_BASE}/TodoCategories`, {
      method: 'GET',
    });
  }

  /**
   * POST /api/v{version}/TodoCategories
   */
  async createTodoCategory(category: TodoCategoryCreate): Promise<TodoCategory> {
    return this.authenticatedFetch<TodoCategory>(`${API_BASE}/TodoCategories`, {
      method: 'POST',
      body: JSON.stringify(category),
    });
  }

  /**
   * GET /api/v{version}/TodoCategories/{id}
   */
  async getTodoCategory(id: string): Promise<TodoCategory> {
    return this.authenticatedFetch<TodoCategory>(`${API_BASE}/TodoCategories/${id}`, {
      method: 'GET',
    });
  }

  /**
   * PUT /api/v{version}/TodoCategories/{id}
   */
  async updateTodoCategory(id: string, category: TodoCategoryEdit): Promise<TodoCategory> {
    return this.authenticatedFetch<TodoCategory>(`${API_BASE}/TodoCategories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(category),
    });
  }

  /**
   * DELETE /api/v{version}/TodoCategories/{id}
   */
  async deleteTodoCategory(id: string): Promise<void> {
    return this.authenticatedFetch<void>(`${API_BASE}/TodoCategories/${id}`, {
      method: 'DELETE',
    });
  }

  // ==================== TodoPriorities ====================

  /**
   * GET /api/v{version}/TodoPriorities
   */
  async getTodoPriorities(): Promise<TodoPriority[]> {
    return this.authenticatedFetch<TodoPriority[]>(`${API_BASE}/TodoPriorities`, {
      method: 'GET',
    });
  }

  /**
   * POST /api/v{version}/TodoPriorities
   */
  async createTodoPriority(priority: TodoPriorityCreate): Promise<TodoPriority> {
    return this.authenticatedFetch<TodoPriority>(`${API_BASE}/TodoPriorities`, {
      method: 'POST',
      body: JSON.stringify(priority),
    });
  }

  /**
   * GET /api/v{version}/TodoPriorities/{id}
   */
  async getTodoPriority(id: string): Promise<TodoPriority> {
    return this.authenticatedFetch<TodoPriority>(`${API_BASE}/TodoPriorities/${id}`, {
      method: 'GET',
    });
  }

  /**
   * PUT /api/v{version}/TodoPriorities/{id}
   */
  async updateTodoPriority(id: string, priority: TodoPriorityEdit): Promise<TodoPriority> {
    return this.authenticatedFetch<TodoPriority>(`${API_BASE}/TodoPriorities/${id}`, {
      method: 'PUT',
      body: JSON.stringify(priority),
    });
  }

  /**
   * DELETE /api/v{version}/TodoPriorities/{id}
   */
  async deleteTodoPriority(id: string): Promise<void> {
    return this.authenticatedFetch<void>(`${API_BASE}/TodoPriorities/${id}`, {
      method: 'DELETE',
    });
  }

  // ==================== TodoTasks ====================

  /**
   * GET /api/v{version}/TodoTasks
   */
  async getTodoTasks(): Promise<TodoTask[]> {
    return this.authenticatedFetch<TodoTask[]>(`${API_BASE}/TodoTasks`, {
      method: 'GET',
    });
  }

  /**
   * POST /api/v{version}/TodoTasks
   */
  async createTodoTask(task: TodoTaskCreate): Promise<TodoTask> {
    return this.authenticatedFetch<TodoTask>(`${API_BASE}/TodoTasks`, {
      method: 'POST',
      body: JSON.stringify(task),
    });
  }

  /**
   * GET /api/v{version}/TodoTasks/{id}
   */
  async getTodoTask(id: string): Promise<TodoTask> {
    return this.authenticatedFetch<TodoTask>(`${API_BASE}/TodoTasks/${id}`, {
      method: 'GET',
    });
  }

  /**
   * PUT /api/v{version}/TodoTasks/{id}
   */
  async updateTodoTask(id: string, task: TodoTaskCreate): Promise<TodoTask> {
    return this.authenticatedFetch<TodoTask>(`${API_BASE}/TodoTasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(task),
    });
  }

  /**
   * DELETE /api/v{version}/TodoTasks/{id}
   */
  async deleteTodoTask(id: string): Promise<void> {
    return this.authenticatedFetch<void>(`${API_BASE}/TodoTasks/${id}`, {
      method: 'DELETE',
    });
  }
}

// Export singleton instance
export const api = new ApiService();
