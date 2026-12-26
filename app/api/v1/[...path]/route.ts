const BACKEND_URL = 'https://tollbackend.vercel.app';

// const BACKEND_URL = 'http://localhost:4000';

async function proxy(request: Request) {
  const incomingUrl = new URL(request.url);

  const targetUrl =
    BACKEND_URL + incomingUrl.pathname + incomingUrl.search;

  const headers = new Headers(request.headers);

  headers.delete('host');
  headers.delete('connection');
  headers.delete('content-length');
  headers.delete('accept-encoding');

  const method = request.method.toUpperCase();

  try {
    const upstream = await fetch(targetUrl, {
      method,
      headers,
      body:
        method === 'GET' || method === 'HEAD'
          ? undefined
          : await request.arrayBuffer(),
      cache: 'no-store',
      redirect: 'manual',
    });

    const responseHeaders = new Headers(upstream.headers);
    const setCookie = upstream.headers.get('set-cookie');

    if (setCookie) {
      responseHeaders.set(
        'set-cookie',
        setCookie.replace(/;\s*Domain=[^;]+/i, '')
      );
    }

    responseHeaders.delete('content-encoding');
    responseHeaders.delete('content-length');
    responseHeaders.delete('transfer-encoding');

    return new Response(
      method === 'HEAD' ? null : await upstream.arrayBuffer(),
      {
        status: upstream.status,
        headers: responseHeaders,
      }
    );
  } catch (error) {
    console.error('Merchant API proxy error:', error);

    return Response.json(
      { error: 'Backend server is unavailable' },
      { status: 502 }
    );
  }
}

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const PATCH = proxy;
export const DELETE = proxy;
export const OPTIONS = proxy;

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
