import type { NextRequest } from "next/server";

export const maxDuration = 300;

type RouteContext = {
  params: Promise<{ path: string[] }>;
};

async function proxyRequest(
  request: NextRequest,
  context: RouteContext,
) {
  const apiUrl = process.env.API_URL;

  if (!apiUrl) {
    return Response.json(
      { success: false, message: "API_URL is not configured" },
      { status: 500 },
    );
  }

  const { path } = await context.params;
  const pathname = path.map(encodeURIComponent).join("/");
  const search = new URL(request.url).search;

  const headers = new Headers(request.headers);

  headers.delete("host");
  headers.delete("connection");
  headers.delete("content-length");
  headers.delete("transfer-encoding");

  try {
    const upstream = await fetch(
      `${apiUrl.replace(/\/+$/, "")}/api/${pathname}${search}`,
      {
        method: request.method,
        headers,
        body:
          request.method === "GET" || request.method === "HEAD"
            ? undefined
            : await request.arrayBuffer(),
        cache: "no-store",
        redirect: "manual",
        signal: request.signal,
      },
    );

    const responseHeaders = new Headers();

    upstream.headers.forEach((value, key) => {
      if (
        !["connection", "transfer-encoding", "content-length", "set-cookie"].includes(
          key.toLowerCase(),
        )
      ) {
        responseHeaders.append(key, value);
      }
    });

    for (const cookie of upstream.headers.getSetCookie()) {
      responseHeaders.append("set-cookie", cookie);
    }

    return new Response(upstream.body, {
      status: upstream.status,
      headers: responseHeaders,
    });
  } catch (error) {
    console.error("API proxy error:", error);

    return Response.json(
      { success: false, message: "Unable to reach the API server" },
      { status: 502 },
    );
  }
}

export const GET = proxyRequest;
export const POST = proxyRequest;
export const PUT = proxyRequest;
export const PATCH = proxyRequest;
export const DELETE = proxyRequest;
export const OPTIONS = proxyRequest;
export const HEAD = proxyRequest;
