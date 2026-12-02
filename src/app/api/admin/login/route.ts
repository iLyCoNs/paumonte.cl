import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  createSessionToken,
  getAdminPasswordConfig,
  verifyAdminPassword,
} from "@/lib/adminAuth";
import { detectStorageMode } from "@/lib/catalogStore";

export async function POST(req: NextRequest) {
  let body: { password?: string } = {};
  try {
    body = (await req.json()) as { password?: string };
  } catch {
    return NextResponse.json(
      { error: "Solicitud inválida." },
      { status: 400 }
    );
  }

  const candidate = typeof body.password === "string" ? body.password : "";
  if (!candidate || !verifyAdminPassword(candidate)) {
    return NextResponse.json(
      { error: "Clave incorrecta. Verifica e intenta nuevamente." },
      { status: 401 }
    );
  }

  const token = createSessionToken();
  const [{ isDefaultPassword }, storageMode] = await Promise.all([
    Promise.resolve(getAdminPasswordConfig()),
    detectStorageMode(),
  ]);

  const res = NextResponse.json({
    authenticated: true,
    isDefaultPassword,
    storageMode,
  });

  res.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return res;
}
