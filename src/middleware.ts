import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // Strip PayPal token from root path queries like '/?token=...'
  if (pathname === '/' && searchParams.has('token')) {
    const url = request.nextUrl.clone();
    url.search = '';
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/'],
};
