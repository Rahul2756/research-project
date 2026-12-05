import { NextResponse } from "next/server";
import {
  createAdminSessionToken,
  getSessionCookieOptions,
  isAdminAuthConfigured,
  verifyAdminCredentials,
} from "@/lib/auth";
import { checkRateLimit, getTransientClientKey } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const clientKey = getTransientClientKey(request, "admin-login");
  const rate = checkRateLimit(clientKey, 10, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error:
          "Too many login attempts. Please wait a few minutes before trying again.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rate.retryAfterSeconds),
          "Cache-Control": "no-store",
        },
      },
    );
  }

  if (!isAdminAuthConfigured()) {
    return NextResponse.json(
      {
        error:
          "Administrator authentication is not configured on the server. Check environment variables.",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "Username and password are required." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const { username, password } = body as {
    username?: unknown;
    password?: unknown;
  };

  if (
    typeof username !== "string" ||
    typeof password !== "string" ||
    !username.trim() ||
    !password
  ) {
    return NextResponse.json(
      { error: "Username and password are required." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const valid = verifyAdminCredentials(username.trim(), password);
  if (!valid) {
    return NextResponse.json(
      { error: "Invalid username or password." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  const token = createAdminSessionToken(username.trim());
  const cookieOpts = getSessionCookieOptions();

  const response = NextResponse.json(
    { ok: true },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
  response.cookies.set(cookieOpts.name, token, {
    httpOnly: cookieOpts.httpOnly,
    sameSite: cookieOpts.sameSite,
    secure: cookieOpts.secure,
    path: cookieOpts.path,
    maxAge: cookieOpts.maxAge,
  });

  return response;
}
