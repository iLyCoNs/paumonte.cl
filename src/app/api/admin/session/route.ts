import { NextResponse } from "next/server";
import {
  getAdminPasswordConfig,
  isAdminAuthenticated,
} from "@/lib/adminAuth";
import { detectStorageMode } from "@/lib/catalogStore";

export async function GET() {
  const [authenticated, storageMode] = await Promise.all([
    isAdminAuthenticated(),
    detectStorageMode(),
  ]);
  const { isDefaultPassword } = getAdminPasswordConfig();

  return NextResponse.json({
    authenticated,
    isDefaultPassword,
    storageMode,
  });
}
