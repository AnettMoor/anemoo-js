// ============================================================
// Domain types
// ============================================================

export interface IUser {
  id: string;
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  createdAt: string;
}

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

// ============================================================
// JWT payload stored inside the access token
// (Fix #19: only userId + email, no firstName/lastName)
// ============================================================

export interface JwtPayload {
  userId: string;
  email: string;
}

// ============================================================
// Database row types (PostgreSQL)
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

// Extra resources (not in lecture, kept for additional functionality)
export interface ListItemRow {
  id: string;
  apiKey: string;
  description: string;
  completed: boolean;
}

export interface ListItemResponse {
  id: string;
  description: string;
  completed: boolean;
}

export interface TodoPriorityRow {
  id: string;
  userId: string;
  priorityName: string;
  prioritySort: number;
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


