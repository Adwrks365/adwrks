"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AdminLeadModal } from "./AdminLeadModal";
import { AdminToastStack, type AdminToastItem } from "./AdminToastStack";

export type LeadRecord = Record<string, string | null>;

type Ctx = {
  canEdit: boolean;
  openLead: (leadId: string, returnFocus?: HTMLElement | null) => void;
  pushToast: (message: string, tone?: AdminToastItem["tone"]) => void;
  subscribeLeadSaved: (fn: (lead: LeadRecord) => void) => () => void;
};

const WorkspaceContext = createContext<Ctx | null>(null);

export function useAdminWorkspace(): Ctx {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error("AdminWorkspaceProvider missing");
  return ctx;
}

export function AdminWorkspaceProvider({ canEdit, children }: { canEdit: boolean; children: ReactNode }) {
  const [modalLeadId, setModalLeadId] = useState<string | null>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const [toasts, setToasts] = useState<AdminToastItem[]>([]);
  const listenersRef = useRef(new Set<(lead: LeadRecord) => void>());

  const pushToast = useCallback((message: string, tone: AdminToastItem["tone"] = "info") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const openLead = useCallback((leadId: string, returnFocus?: HTMLElement | null) => {
    returnFocusRef.current = returnFocus ?? null;
    setModalLeadId(leadId);
  }, []);

  const subscribeLeadSaved = useCallback((fn: (lead: LeadRecord) => void) => {
    listenersRef.current.add(fn);
    return () => listenersRef.current.delete(fn);
  }, []);

  const notifySaved = useCallback((lead: LeadRecord) => {
    listenersRef.current.forEach((fn) => fn(lead));
  }, []);

  const closeModal = useCallback(() => {
    setModalLeadId(null);
    const el = returnFocusRef.current;
    returnFocusRef.current = null;
    queueMicrotask(() => el?.focus());
  }, []);

  const value = useMemo(
    () => ({ canEdit, openLead, pushToast, subscribeLeadSaved }),
    [canEdit, openLead, pushToast, subscribeLeadSaved],
  );

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
      <AdminLeadModal
        leadId={modalLeadId}
        canEdit={canEdit}
        onClose={closeModal}
        onSaved={(lead) => {
          notifySaved(lead);
          pushToast("השינויים נשמרו בהצלחה.", "success");
        }}
        onError={(message) => pushToast(message, "error")}
      />
      <AdminToastStack items={toasts} onDismiss={(id) => setToasts((p) => p.filter((t) => t.id !== id))} />
    </WorkspaceContext.Provider>
  );
}