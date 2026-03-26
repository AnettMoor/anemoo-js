import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('jwt_token')?.value;
  
  // Paths that require authentication
  const protectedPaths = ['/tasks', '/categories', '/priorities'];
  const isProtectedPath = protectedPaths.some(path => request.nextUrl.pathname.startsWith(path));
  
  // Public paths (login, register)
  const publicPaths = ['/login', '/register'];
  const isPublicPath = publicPaths.some(path => request.nextUrl.pathname.startsWith(path));
  
  // Check if token exists
  const hasToken = token && token.length > 0;
  
  // If trying to access protected route without token, redirect to login
  if (isProtectedPath && !hasToken) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }
  
  // If already authenticated and trying to access login/register, redirect to home
  if (isPublicPath && hasToken) {
    return NextResponse.redirect(new URL('/', request.url));
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/tasks/:path*',
    '/categories/:path*',
    '/priorities/:path*',
    '/login',
    '/register',
  ],
};
