import { NextRequest, NextResponse } from 'next/server'

const BLOCKED_BOT_PATTERN =
  /ClaudeBot|Claude-Web|anthropic-ai|GPTBot|ChatGPT-User|OAI-SearchBot|Bytespider|CCBot|Amazonbot|Meta-ExternalAgent|FacebookBot|PerplexityBot|MJ12bot|AhrefsBot|SemrushBot|DotBot|PetalBot|DataForSeoBot|BLEXBot/i

export function middleware(request: NextRequest) {
  const userAgent = request.headers.get('user-agent') || ''
  const pathname = request.nextUrl.pathname

  // Allow bots to read robots.txt so they respect Disallow rules and stop scheduling crawls
  if (pathname !== '/robots.txt' && BLOCKED_BOT_PATTERN.test(userAgent)) {
    return new NextResponse('Forbidden', {
      status: 403,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'public, max-age=3600',
      },
    })
  }

  // Block automated Next-Action vulnerability scanners (storefront has no Server Actions)
  if (request.method === 'POST' && request.headers.has('next-action')) {
    return new NextResponse(null, { status: 400 })
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
