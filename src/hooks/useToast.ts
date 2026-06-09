"use client";

import { useState, useCallback } from "react";

type ToastVariant = "default" | "destructive";

interface Toast {
  id: string;
  title?: string;
  description?: string;
  variant?: ToastVariant;
  action?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

let toastCount = 0;

const listeners: Array<(toasts: Toast[]) => void> = [];
let memoryState: Toast[] = [];

function dispatch(action: { type: "ADD" | "REMOVE"; toast?: Toast; id?: string }) {
  if (action.type === "ADD" && action.toast) {
    memoryState = [action.toast, ...memoryState].slice(0, 5);
  } else if (action.type === "REMOVE" && action.id) {
    memoryState = memoryState.filter((t) => t.id !== action.id);
  }
  listeners.forEach((l) => l(memoryState));
}

export function toast({
  title,
  description,
  variant = "default",
}: Omit<Toast, "id">) {
  const id = String(++toastCount);
  dispatch({
    type: "ADD",
    toast: {
      id,
      title,
      description,
      variant,
      open: true,
      onOpenChange: (open) => {
        if (!open) dispatch({ type: "REMOVE", id });
      },
    },
  });
  setTimeout(() => dispatch({ type: "REMOVE", id }), 5000);
}

export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>(memoryState);

  const listener = useCallback((state: Toast[]) => setToasts([...state]), []);

  useState(() => {
    listeners.push(listener);
    return () => {
      const idx = listeners.indexOf(listener);
      if (idx > -1) listeners.splice(idx, 1);
    };
  });

  return { toasts, toast };
}
