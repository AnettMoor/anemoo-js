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
  ListItem,
  ListItemCreate,
  Message,
} from '@/types';

const API_VERSION = '1';
const API_BASE = `/api/v${API_VERSION}`;

/**
 * API Service - handles all HTTP requests to the backend
 * Base URL: /api/v1
 */
class ApiService {
  private getHeaders(): HeadersInit {
    const token = localStorage.getItem('jwt_token');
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

  private async handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || `HTTP ${response.status}: ${response.statusText}`);
    }
    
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

  // ==================== ListItems ====================

  /**
   * GET /api/v{version}/ListItems
   */
  async getListItems(): Promise<ListItem[]> {
    const response = await fetch(`${API_BASE}/ListItems`, {
      method: 'GET',
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse<ListItem[]>(response);
  }

  /**
   * POST /api/v{version}/ListItems
   */
  async createListItem(item: ListItemCreate): Promise<ListItem> {
    const response = await fetch(`${API_BASE}/ListItems`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(item),
    });
    return this.handleResponse<ListItem>(response);
  }

  /**
   * GET /api/v{version}/ListItems/{id}
   */
  async getListItem(id: string): Promise<ListItem> {
    const response = await fetch(`${API_BASE}/ListItems/${id}`, {
      method: 'GET',
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse<ListItem>(response);
  }

  /**
   * PUT /api/v{version}/ListItems/{id}
   */
  async updateListItem(id: string, item: ListItemCreate): Promise<ListItem> {
    const response = await fetch(`${API_BASE}/ListItems/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(item),
    });
    return this.handleResponse<ListItem>(response);
  }

  /**
   * DELETE /api/v{version}/ListItems/{id}
   */
  async deleteListItem(id: string): Promise<void> {
    const response = await fetch(`${API_BASE}/ListItems/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse<void>(response);
  }

  // ==================== TodoCategories ====================

  /**
   * GET /api/v{version}/TodoCategories
   */
  async getTodoCategories(): Promise<TodoCategory[]> {
    const response = await fetch(`${API_BASE}/TodoCategories`, {
      method: 'GET',
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse<TodoCategory[]>(response);
  }

  /**
   * POST /api/v{version}/TodoCategories
   */
  async createTodoCategory(category: TodoCategoryCreate): Promise<TodoCategory> {
    const response = await fetch(`${API_BASE}/TodoCategories`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(category),
    });
    return this.handleResponse<TodoCategory>(response);
  }

  /**
   * GET /api/v{version}/TodoCategories/{id}
   */
  async getTodoCategory(id: string): Promise<TodoCategory> {
    const response = await fetch(`${API_BASE}/TodoCategories/${id}`, {
      method: 'GET',
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse<TodoCategory>(response);
  }

  /**
   * PUT /api/v{version}/TodoCategories/{id}
   */
  async updateTodoCategory(id: string, category: TodoCategoryEdit): Promise<TodoCategory> {
    const response = await fetch(`${API_BASE}/TodoCategories/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(category),
    });
    return this.handleResponse<TodoCategory>(response);
  }

  /**
   * DELETE /api/v{version}/TodoCategories/{id}
   */
  async deleteTodoCategory(id: string): Promise<void> {
    const response = await fetch(`${API_BASE}/TodoCategories/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse<void>(response);
  }

  // ==================== TodoPriorities ====================

  /**
   * GET /api/v{version}/TodoPriorities
   */
  async getTodoPriorities(): Promise<TodoPriority[]> {
    const response = await fetch(`${API_BASE}/TodoPriorities`, {
      method: 'GET',
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse<TodoPriority[]>(response);
  }

  /**
   * POST /api/v{version}/TodoPriorities
   */
  async createTodoPriority(priority: TodoPriorityCreate): Promise<TodoPriority> {
    const response = await fetch(`${API_BASE}/TodoPriorities`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(priority),
    });
    return this.handleResponse<TodoPriority>(response);
  }

  /**
   * GET /api/v{version}/TodoPriorities/{id}
   */
  async getTodoPriority(id: string): Promise<TodoPriority> {
    const response = await fetch(`${API_BASE}/TodoPriorities/${id}`, {
      method: 'GET',
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse<TodoPriority>(response);
  }

  /**
   * PUT /api/v{version}/TodoPriorities/{id}
   */
  async updateTodoPriority(id: string, priority: TodoPriorityCreate): Promise<TodoPriority> {
    const response = await fetch(`${API_BASE}/TodoPriorities/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(priority),
    });
    return this.handleResponse<TodoPriority>(response);
  }

  /**
   * DELETE /api/v{version}/TodoPriorities/{id}
   */
  async deleteTodoPriority(id: string): Promise<void> {
    const response = await fetch(`${API_BASE}/TodoPriorities/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse<void>(response);
  }

  // ==================== TodoTasks ====================

  /**
   * GET /api/v{version}/TodoTasks
   */
  async getTodoTasks(): Promise<TodoTask[]> {
    const response = await fetch(`${API_BASE}/TodoTasks`, {
      method: 'GET',
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse<TodoTask[]>(response);
  }

  /**
   * POST /api/v{version}/TodoTasks
   */
  async createTodoTask(task: TodoTaskCreate): Promise<TodoTask> {
    const response = await fetch(`${API_BASE}/TodoTasks`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(task),
    });
    return this.handleResponse<TodoTask>(response);
  }

  /**
   * GET /api/v{version}/TodoTasks/{id}
   */
  async getTodoTask(id: string): Promise<TodoTask> {
    const response = await fetch(`${API_BASE}/TodoTasks/${id}`, {
      method: 'GET',
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse<TodoTask>(response);
  }

  /**
   * PUT /api/v{version}/TodoTasks/{id}
   */
  async updateTodoTask(id: string, task: TodoTaskCreate): Promise<TodoTask> {
    const response = await fetch(`${API_BASE}/TodoTasks/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(task),
    });
    return this.handleResponse<TodoTask>(response);
  }

  /**
   * DELETE /api/v{version}/TodoTasks/{id}
   */
  async deleteTodoTask(id: string): Promise<void> {
    const response = await fetch(`${API_BASE}/TodoTasks/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse<void>(response);
  }
}

// Export singleton instance
export const api = new ApiService();
