import { NextRequest, NextResponse } from "next/server";
import {
  getAdminPasswordConfig,
  isAdminAuthenticated,
} from "@/lib/adminAuth";
import { detectStorageMode, pingKvConnection } from "@/lib/catalogStore";

export async function GET(req: NextRequest) {
  const [authenticated, storageMode] = await Promise.all([
    isAdminAuthenticated(),
    detectStorageMode(),
  ]);
  const { isDefaultPassword } = getAdminPasswordConfig();

  const shouldVerify = req.nextUrl.searchParams.get("verify") === "1";
  const kvHealth =
    shouldVerify && authenticated ? await pingKvConnection() : undefined;

  return NextResponse.json({
    authenticated,
    isDefaultPassword,
    storageMode,
    ...(kvHealth ? { kvHealth } : {}),
  });
}
