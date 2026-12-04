import { type NextRequest, NextResponse } from "next/server";
import {
  API_BASE_URL,
  API_KEY_HEADER,
  DEFAULT_BACKEND_API_URL,
  NETWORK_HEADER,
} from "@/constants/app.constants";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const UPSTREAM_TIMEOUT_MS = 90_000;

function resolveUpstreamBaseUrl(): string {
  const configured =
    process.env.BACKEND_API_URL?.trim() ||
    (API_BASE_URL.startsWith("http://") || API_BASE_URL.startsWith("https://")
      ? API_BASE_URL
      : DEFAULT_BACKEND_API_URL);
  return configured.replace(/\/+$/, "");
}

function buildForwardHeaders(request: NextRequest): Headers {
  const headers = new Headers();
  const forwardNames = [
    "content-type",
    NETWORK_HEADER,
    API_KEY_HEADER,
    "x-request-id",
    "x-forwarded-for",
  ];

  for (const name of forwardNames) {
    const value = request.headers.get(name);
    if (value) {
      headers.set(name, value);
    }
  }

  return headers;
}

async function proxyRequest(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
): Promise<NextResponse> {
  const { path } = await context.params;
  const upstreamBase = resolveUpstreamBaseUrl();
  const search = request.nextUrl.search || "";
  const targetUrl = `${upstreamBase}/${path.join("/")}${search}`;

  const method = request.method.toUpperCase();
  const body =
    method === "GET" || method === "HEAD" ? undefined : await request.text();

  try {
    const upstreamResponse = await fetch(targetUrl, {
      method,
      headers: buildForwardHeaders(request),
      body: body && body.length > 0 ? body : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });

    const responseText = await upstreamResponse.text();
    const contentType =
      upstreamResponse.headers.get("content-type") ?? "application/json";

    return new NextResponse(responseText, {
      status: upstreamResponse.status,
      headers: {
        "content-type": contentType,
        "cache-control": "no-store",
      },
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to reach upstream backend server.";
    return NextResponse.json(
      {
        success: false,
        statusCode: 502,
        error: "Bad Gateway",
        message: `Backend proxy error: ${message}`,
      },
      { status: 502 },
    );
  }
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
): Promise<NextResponse> {
  return proxyRequest(request, context);
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
): Promise<NextResponse> {
  return proxyRequest(request, context);
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
): Promise<NextResponse> {
  return proxyRequest(request, context);
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
): Promise<NextResponse> {
  return proxyRequest(request, context);
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
): Promise<NextResponse> {
  return proxyRequest(request, context);
}

export async function OPTIONS(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
): Promise<NextResponse> {
  return proxyRequest(request, context);
}
