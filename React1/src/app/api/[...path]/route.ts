import { NextRequest, NextResponse } from 'next/server';

/**
 * Catch-all API route that proxies requests to the backend.
 *
 * Replaces the `rewrites()` approach in next.config.js, which can silently
 * drop the request body for PUT / PATCH / DELETE when proxying to an
 * external host.  Using an explicit route handler gives us full control
 * over headers, body forwarding, and error handling.
 */

const BACKEND_BASE = 'https://taltech.akaver.com';

async function proxyRequest(request: NextRequest): Promise<NextResponse> {
  // Build the backend URL: keep pathname + query string
  const { pathname, search } = request.nextUrl;
  const target = `${BACKEND_BASE}${pathname}${search}`;

  // Forward relevant headers (strip hop-by-hop headers)
  const fwdHeaders = new Headers();
  request.headers.forEach((value, key) => {
    const lower = key.toLowerCase();
    if (
      lower !== 'host' &&
      lower !== 'connection' &&
      lower !== 'keep-alive' &&
      lower !== 'transfer-encoding'
    ) {
      fwdHeaders.set(key, value);
    }
  });
  // Ensure the backend sees the correct Host
  fwdHeaders.set('Host', 'taltech.akaver.com');

  // Read body for methods that carry one
  const hasBody = !['GET', 'HEAD'].includes(request.method);
  const body = hasBody ? await request.text() : undefined;

  const backendResponse = await fetch(target, {
    method: request.method,
    headers: fwdHeaders,
    body,
    // @ts-expect-error — Next.js fetch supports `duplex` in Node >=18
    duplex: hasBody ? 'half' : undefined,
  });

  // Build the response — strip hop-by-hop headers coming back
  const resHeaders = new Headers();
  backendResponse.headers.forEach((value, key) => {
    const lower = key.toLowerCase();
    if (lower !== 'transfer-encoding' && lower !== 'connection') {
      resHeaders.set(key, value);
    }
  });

  return new NextResponse(backendResponse.body, {
    status: backendResponse.status,
    statusText: backendResponse.statusText,
    headers: resHeaders,
  });
}

export async function GET(req: NextRequest) {
  return proxyRequest(req);
}
export async function POST(req: NextRequest) {
  return proxyRequest(req);
}
export async function PUT(req: NextRequest) {
  return proxyRequest(req);
}
export async function PATCH(req: NextRequest) {
  return proxyRequest(req);
}
export async function DELETE(req: NextRequest) {
  return proxyRequest(req);
}
export async function OPTIONS(req: NextRequest) {
  return proxyRequest(req);
}
