"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { AdminLoginView } from "@/components/admin/AdminLoginView";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { useCatalog } from "@/context/CatalogContext";
import type { StorageMode } from "@/lib/catalogStore";

interface SessionState {
  checked: boolean;
  authenticated: boolean;
  isDefaultPassword: boolean;
  storageMode: StorageMode;
}

export default function AdminPage() {
  const { refreshCatalog } = useCatalog();
  const [session, setSession] = useState<SessionState>({
    checked: false,
    authenticated: false,
    isDefaultPassword: true,
    storageMode: "file",
  });

  const loadSession = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/session", { cache: "no-store" });
      const data = await res.json();
      setSession({
        checked: true,
        authenticated: Boolean(data.authenticated),
        isDefaultPassword: Boolean(data.isDefaultPassword),
        storageMode: data.storageMode || "file",
      });
      if (data.authenticated) {
        await refreshCatalog(true);
      }
    } catch {
      setSession((prev) => ({ ...prev, checked: true, authenticated: false }));
    }
  }, [refreshCatalog]);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setSession((prev) => ({ ...prev, authenticated: false }));
  };

  if (!session.checked) {
    return (
      <div className="min-h-screen bg-[#171D08] text-[#FCFCE4] flex items-center justify-center gap-2 text-sm">
        <Loader2 className="w-5 h-5 animate-spin text-[#E1BFA6]" />
        <span>Cargando taller Paumonté...</span>
      </div>
    );
  }

  if (!session.authenticated) {
    return (
      <AdminLoginView
        isDefaultPassword={session.isDefaultPassword}
        onSuccess={loadSession}
      />
    );
  }

  return (
    <AdminDashboard
      storageMode={session.storageMode}
      isDefaultPassword={session.isDefaultPassword}
      onLogout={handleLogout}
    />
  );
}
