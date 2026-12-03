import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { getWorkshopState, saveWorkshopState } from "@/lib/workshopStore";
import { DEFAULT_WORKSHOP_STATE } from "@/lib/workshopTypes";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }
  const state = await getWorkshopState();
  return NextResponse.json(state);
}

export async function PUT(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  let body: { materials?: unknown; action?: string };
  try {
    body = (await req.json()) as { materials?: unknown; action?: string };
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  if (body.action === "reset") {
    const result = await saveWorkshopState({
      materials: DEFAULT_WORKSHOP_STATE.materials,
    });
    return NextResponse.json(result);
  }

  if (!Array.isArray(body.materials)) {
    return NextResponse.json(
      { error: "Listado de materiales inválido." },
      { status: 400 }
    );
  }

  try {
    const result = await saveWorkshopState({ materials: body.materials });
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "No se pudo guardar la lista de insumos.",
      },
      { status: 400 }
    );
  }
}
