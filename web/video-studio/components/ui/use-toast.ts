"use client";

import * as React from "react";
import { useCallback, useMemo } from "react";
import { Cross2Icon } from "@radix-ui/react-icons";

import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

export type ToastActionElement = React.ReactNode;

export interface ToastProps {
  id: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: ToastActionElement;
  duration?: number;
  variant?: "default" | "destructive" | "success";
}

const TOAST_LIMIT = 5;
const TOAST_REMOVE_DELAY = 1000;

type ToasterToast = ToastProps & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

type ToasterState = {
  toasts: ToasterToast[];
};

const listeners: Array<(state: ToasterState) => void> = [];
let toasts: ToasterToast[] = [];

function dispatch(action: ToastAction) {
  switch (action.type) {
    case "ADD":
      toasts = [
        action.toast,
        ...toasts.filter((toast) => toast.id !== action.toast.id)
      ].slice(0, TOAST_LIMIT);
      break;
    case "DISMISS":
      toasts = toasts.map((toast) =>
        toast.id === action.toastId ? { ...toast, open: false } : toast
      );
      break;
    case "REMOVE":
      toasts = toasts.filter((toast) => toast.id !== action.toastId);
      break;
  }
  listeners.forEach((listener) => listener({ toasts }));
}

type ToastAction =
  | { type: "ADD"; toast: ToasterToast }
  | { type: "DISMISS"; toastId?: string }
  | { type: "REMOVE"; toastId: string };

function toast({
  title,
  description,
  action,
  duration = 3500,
  variant = "default"
}: Omit<ToastProps, "id">) {
  const id = Math.random().toString(36).slice(2, 9);

  const onOpenChange = (open: boolean) => {
    if (!open) {
      dispatch({ type: "DISMISS", toastId: id });
      setTimeout(() => dispatch({ type: "REMOVE", toastId: id }), TOAST_REMOVE_DELAY);
    }
  };

  const toast: ToasterToast = {
    id,
    title,
    description,
    action,
    duration,
    variant,
    open: true,
    onOpenChange
  };

  dispatch({ type: "ADD", toast });

  if (duration > 0) {
    setTimeout(() => onOpenChange(false), duration);
  }

  return id;
}

function useToast() {
  const [state, setState] = React.useState<ToasterState>({ toasts });

  React.useEffect(() => {
    listeners.push(setState);
    return () => {
      const index = listeners.indexOf(setState);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    };
  }, []);

  const dismiss = useCallback((toastId?: string) => {
    dispatch({ type: "DISMISS", toastId });
  }, []);

  return {
    ...state,
    toast,
    dismiss
  };
}

function Toast({
  open,
  onOpenChange,
  title,
  description,
  action,
  variant
}: ToasterToast) {
  const background = useMemo(() => {
    switch (variant) {
      case "destructive":
        return "bg-red-500/10 border-red-500/40 text-red-600";
      case "success":
        return "bg-emerald-500/10 border-emerald-500/30 text-emerald-600";
      default:
        return "bg-white/80 border-slate-200 text-slate-700";
    }
  }, [variant]);

  return open ? (
    <div
      className={cn(
        "pointer-events-auto flex min-w-[280px] max-w-md items-start gap-3 rounded-xl border px-4 py-3 shadow-xl backdrop-blur",
        background
      )}
      role="alert"
    >
      <div className="flex-1 space-y-1">
        {title && <div className="text-sm font-semibold leading-none">{title}</div>}
        {description && (
          <p className="text-sm text-muted-foreground/80">{description}</p>
        )}
        {action}
      </div>
      <button
        onClick={() => onOpenChange(false)}
        className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "h-8 w-8 text-muted-foreground")}
      >
        <Cross2Icon className="h-4 w-4" />
      </button>
    </div>
  ) : null;
}

export { useToast, toast, Toast };
