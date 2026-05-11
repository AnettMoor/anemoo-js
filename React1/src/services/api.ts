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

// Default request timeout in milliseconds
const REQUEST_TIMEOUT_MS = 15_000;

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

  /** Build headers that include the JWT Bearer token if one is stored */
  private getAuthHeaders(): HeadersInit {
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

  /** Build headers WITHOUT an Authorization header (used for auth endpoints) */
  private getPublicHeaders(): HeadersInit {
    return {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };
  }

  /** Wraps fetch() with an AbortController timeout so requests never hang forever */
  private async fetchWithTimeout(
    url: string,
    options: RequestInit,
    timeoutMs = REQUEST_TIMEOUT_MS,
  ): Promise<Response> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetch(url, { ...options, signal: controller.signal });
    } finally {
      clearTimeout(timer);
    }
  }

  /** Parse and throw a descriptive error from a non-OK response */
  private async throwResponseError(response: Response): Promise<never> {
    const text = await response.text().catch(() => '');
    let message = `HTTP ${response.status}: ${response.statusText}`;
    if (text) {
      try {
        const json = JSON.parse(text);
        message =
          json.detail ||
          json.title ||
          json.message ||
          (Array.isArray(json.messages) && json.messages[0]) ||
          JSON.stringify(json);
      } catch {
        message = text;
      }
    }
    throw new Error(message);
  }

  // Helper method to make authenticated requests with automatic token refresh
  private async authenticatedFetch<T>(
    url: string,
    options: RequestInit,
    retryCount = 0
  ): Promise<T> {
    const response = await this.fetchWithTimeout(url, {
      ...options,
      headers: this.getAuthHeaders(),
    });

    if (response.status === 401 && retryCount === 0 && this.refreshTokenCallback) {
      //try using refresh token to get new JWT and retry original request once
      const refreshed = await this.refreshTokenCallback();
      if (refreshed) {
        return this.authenticatedFetch<T>(url, options, retryCount + 1);
      }
      throw new Error('Session expired. Please log in again.');
    }

    return this.handleResponse<T>(response);
  }

  /** Parse a successful response body. Throws on non-OK responses. */
  private async handleResponse<T>(response: Response): Promise<T> {
    // Throw on non-OK responses
    if (!response.ok) {
      await this.throwResponseError(response);
    }
    
    // Handle empty responses (204 No Content)
    if (response.status === 204) {
      return undefined as T;
    }
    
    //parse json
    const contentType = response.headers.get('content-type') ?? '';
    if (contentType.includes('application/json') || contentType.includes('text/plain')) {
      const text = await response.text();
      if (!text) return undefined as T;
      return JSON.parse(text) as T;
    }
    
    return undefined as T;
  }

  // ==================== Account / Auth ====================

  /**
   * POST /api/v1/Account/Login
   * Does NOT send an Authorization header.
   */
  async login(credentials: Login): Promise<JwtResponse> {
    const response = await this.fetchWithTimeout(`${API_BASE}/Account/Login`, {
      method: 'POST',
      headers: this.getPublicHeaders(),
      body: JSON.stringify(credentials),
    });
    return this.handleResponse<JwtResponse>(response);
  }

  /**
   * POST /api/v1/Account/Register
   * Does NOT send an Authorization header.
   */
  async register(data: Register): Promise<Message> {
    const response = await this.fetchWithTimeout(`${API_BASE}/Account/Register`, {
      method: 'POST',
      headers: this.getPublicHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse<Message>(response);
  }

  /**
   * POST /api/v1/Account/RefreshToken
   * Does NOT send an Authorization header — the expired JWT is in the request body.
   */
  async refreshToken(model: RefreshTokenModel): Promise<JwtResponse> {
    const response = await this.fetchWithTimeout(`${API_BASE}/Account/RefreshToken`, {
      method: 'POST',
      headers: this.getPublicHeaders(),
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
