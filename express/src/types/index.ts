// ============================================================
// Auth DTOs
// ============================================================

export interface RegisterDto {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface RefreshTokenDto {
  jwt: string;
  refreshToken: string;
}

export interface JwtResponse {
  token: string;
  refreshToken: string;
  firstName: string;
  lastName: string;
}

export interface MessageResponse {
  messages: string[];
}

// ============================================================
// JWT payload stored inside the access token
// ============================================================

export interface JwtPayload {
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
}

// ============================================================
// Database row types  (SQLite stores booleans as 0/1)
// ============================================================

export interface UserRow {
  id: string;
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  createdAt: string;
}

export interface RefreshTokenRow {
  id: string;
  userId: string;
  token: string;
  expiresAt: string;
  createdAt: string;
}

export interface ListItemRow {
  id: string;
  apiKey: string;
  description: string;
  completed: number; // 0 | 1
}

export interface TodoCategoryRow {
  id: string;
  userId: string;
  categoryName: string;
  categorySort: number;
  syncDt: string;
  tag: string;
}

export interface TodoPriorityRow {
  id: string;
  userId: string;
  priorityName: string;
  prioritySort: number;
  syncDt: string;
  tag: string;
}

export interface TodoTaskRow {
  id: string;
  userId: string;
  taskName: string;
  taskSort: number;
  createdDt: string;
  dueDt: string | null;
  isCompleted: number; // 0 | 1
  isArchived: number;  // 0 | 1
  todoCategoryId: string | null;
  todoPriorityId: string | null;
  syncDt: string;
}

// ============================================================
// API response shapes  (what the client sees)
// ============================================================

export interface ListItemResponse {
  id: string;
  description: string;
  completed: boolean;
}

export interface TodoCategoryResponse {
  id: string;
  appUserId: string;
  categoryName: string;
  categorySort: number;
  syncDt: string;
  tag: string;
}

export interface TodoPriorityResponse {
  id: string;
  appUserId: string;
  priorityName: string;
  prioritySort: number;
  syncDt: string;
  tag: string;
}

export interface TodoTaskResponse {
  id: string;
  appUserId: string;
  taskName: string;
  taskSort: number;
  createdDt: string;
  dueDt: string | null;
  isCompleted: boolean;
  isArchived: boolean;
  todoCategoryId: string;
  todoPriorityId: string;
  syncDt: string;
}

// ============================================================
// Express augmentation – attach userId to Request
// ============================================================

declare global {
  namespace Express {
    interface Request {
      userId?: string;
      jwtPayload?: JwtPayload;
    }
  }
}
