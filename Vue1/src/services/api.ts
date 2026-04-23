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

// Read API base from env var; falls back to relative /api (works with Vite proxy and nginx proxy_pass)
const API_BASE = `${import.meta.env.VITE_API_BASE_URL ?? ''}/api/v1`;

// Default request timeout in milliseconds
const REQUEST_TIMEOUT_MS = 15_000;

/**
 * API Service — handles all HTTP requests to the backend at taltech.akaver.com
 * Base URL: /api/v1 (proxied via Vite dev server or nginx in production)
 */
class ApiService {
  private refreshTokenCallback: (() => Promise<boolean>) | null = null;

  /** Set callback for token refresh (called by auth store on startup) */
  setRefreshTokenCallback(callback: () => Promise<boolean>): void {
    this.refreshTokenCallback = callback;
  }

  /** Build headers that include the JWT Bearer token if one is stored */
  //construct http headers for every API request, automatically attaching jwt token when user is logged in
  private getAuthHeaders(): HeadersInit {
    const token = localStorage.getItem('jwt_token'); //look for a stored token; if found, include it in the Authorization header
    const headers: HeadersInit = {
      'Content-Type': 'application/json', //request body is always JSON
      Accept: 'application/json', //Expect json back
    };
    //if token exists, attach it
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }

  /** Build headers WITHOUT an Authorization header (used for auth endpoints) */
  // sending login, register, and refresh requests without an Authorization header since they either don't have a token yet or the token is expired
  private getPublicHeaders(): HeadersInit {
    return {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };
  }

  /**
   * Wraps fetch() with an AbortController timeout so requests never hang forever.
   */
  private async fetchWithTimeout(
    url: string,
    options: RequestInit,
    timeoutMs = REQUEST_TIMEOUT_MS,
  ): Promise<Response> {
    //instance of a builtin web api class abortcontroller that can be used to cancel a fetch request after a timeout
    const controller = new AbortController();
    //if x ms pass, kill request
    const timer = setTimeout(() => controller.abort(), timeoutMs); //what to do when time runs out, how long to wait
    try {
      //signal, connects the abortcontroller to the fetch request so it can be cancelled when the timer runs out
      return await fetch(url, { ...options, signal: controller.signal });
    } finally {
      clearTimeout(timer);
    }
  }

  /**
   * Parse and throw a descriptive error from a non-OK response.
   * Tries JSON first, then falls back to plain text.
   */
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

  /**
   * Parse a successful response body.
   * Returns undefined for 204 No Content or non-JSON bodies.
   */
  private async handleResponse<T>(response: Response): Promise<T> {
    //if response is not ok (e.g., 4xx or 5xx), try to parse error message and throw
    if (!response.ok) {
      await this.throwResponseError(response);
    }
    //if response is 204 No Content, return undefined
    if (response.status === 204) {
      return undefined as T;
    }
    //if body is json or txt, parse it as json cast to T; otherwise return undefined
    const contentType = response.headers.get('content-type') ?? '';
    if (contentType.includes('application/json') || contentType.includes('text/plain')) {
      const text = await response.text();
      if (!text) return undefined as T;
      //turn json into a plain js object
      //with object we can access properties and bind to values in ui
      return JSON.parse(text) as T;
    }
    return undefined as T;
  }

  /**
   * Make an authenticated request.
   * On 401, attempts a single token refresh then retries.
   * Prevents infinite refresh loops via retryCount guard.
   */
  private async authenticatedFetch<T>(
    url: string,
    options: RequestInit,
    retryCount = 0,
  ): Promise<T> {
    const response = await this.fetchWithTimeout(url, {
      ...options,
      headers: this.getAuthHeaders(),
    });

    //kui token aegunud ürita refreshida
    if (response.status === 401 && retryCount === 0 && this.refreshTokenCallback) {
      const refreshed = await this.refreshTokenCallback();
      if (refreshed) {
        return this.authenticatedFetch<T>(url, options, retryCount + 1);
      }
      // Refresh failed — throw so the caller/store can handle logout
      throw new Error('Session expired. Please log in again.');
    }

    return this.handleResponse<T>(response);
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

  /** GET /api/v1/TodoCategories */
  async getTodoCategories(): Promise<TodoCategory[]> {
    return this.authenticatedFetch<TodoCategory[]>(`${API_BASE}/TodoCategories`, {
      method: 'GET',
    });
  }

  /** POST /api/v1/TodoCategories */
  async createTodoCategory(category: TodoCategoryCreate): Promise<TodoCategory> {
    return this.authenticatedFetch<TodoCategory>(`${API_BASE}/TodoCategories`, {
      method: 'POST',
      body: JSON.stringify(category),
    });
  }

  /** GET /api/v1/TodoCategories/{id} */
  async getTodoCategory(id: string): Promise<TodoCategory> {
    return this.authenticatedFetch<TodoCategory>(`${API_BASE}/TodoCategories/${id}`, {
      method: 'GET',
    });
  }

  /** PUT /api/v1/TodoCategories/{id} */
  async updateTodoCategory(id: string, category: TodoCategoryEdit): Promise<TodoCategory> {
    return this.authenticatedFetch<TodoCategory>(`${API_BASE}/TodoCategories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(category),
    });
  }

  /** DELETE /api/v1/TodoCategories/{id} */
  async deleteTodoCategory(id: string): Promise<void> {
    return this.authenticatedFetch<void>(`${API_BASE}/TodoCategories/${id}`, {
      method: 'DELETE',
    });
  }

  // ==================== TodoPriorities ====================

  /** GET /api/v1/TodoPriorities */
  async getTodoPriorities(): Promise<TodoPriority[]> {
    return this.authenticatedFetch<TodoPriority[]>(`${API_BASE}/TodoPriorities`, {
      method: 'GET',
    });
  }

  /** POST /api/v1/TodoPriorities */
  async createTodoPriority(priority: TodoPriorityCreate): Promise<TodoPriority> {
    return this.authenticatedFetch<TodoPriority>(`${API_BASE}/TodoPriorities`, {
      method: 'POST',
      body: JSON.stringify(priority),
    });
  }

  /** GET /api/v1/TodoPriorities/{id} */
  async getTodoPriority(id: string): Promise<TodoPriority> {
    return this.authenticatedFetch<TodoPriority>(`${API_BASE}/TodoPriorities/${id}`, {
      method: 'GET',
    });
  }

  /** PUT /api/v1/TodoPriorities/{id} */
  async updateTodoPriority(id: string, priority: TodoPriorityEdit): Promise<TodoPriority> {
    return this.authenticatedFetch<TodoPriority>(`${API_BASE}/TodoPriorities/${id}`, {
      method: 'PUT',
      body: JSON.stringify(priority),
    });
  }

  /** DELETE /api/v1/TodoPriorities/{id} */
  async deleteTodoPriority(id: string): Promise<void> {
    return this.authenticatedFetch<void>(`${API_BASE}/TodoPriorities/${id}`, {
      method: 'DELETE',
    });
  }

  // ==================== TodoTasks ====================

  /** GET /api/v1/TodoTasks */
  async getTodoTasks(): Promise<TodoTask[]> {
    return this.authenticatedFetch<TodoTask[]>(`${API_BASE}/TodoTasks`, {
      method: 'GET',
    });
  }

  /** POST /api/v1/TodoTasks */
  async createTodoTask(task: TodoTaskCreate): Promise<TodoTask> {
    return this.authenticatedFetch<TodoTask>(`${API_BASE}/TodoTasks`, {
      method: 'POST',
      body: JSON.stringify(task),
    });
  }

  /** GET /api/v1/TodoTasks/{id} */
  async getTodoTask(id: string): Promise<TodoTask> {
    return this.authenticatedFetch<TodoTask>(`${API_BASE}/TodoTasks/${id}`, {
      method: 'GET',
    });
  }

  /** PUT /api/v1/TodoTasks/{id} */
  async updateTodoTask(id: string, task: TodoTaskCreate): Promise<TodoTask> {
    return this.authenticatedFetch<TodoTask>(`${API_BASE}/TodoTasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(task),
    });
  }

  /** DELETE /api/v1/TodoTasks/{id} */
  async deleteTodoTask(id: string): Promise<void> {
    return this.authenticatedFetch<void>(`${API_BASE}/TodoTasks/${id}`, {
      method: 'DELETE',
    });
  }
}

// Export singleton instance
export const api = new ApiService();
