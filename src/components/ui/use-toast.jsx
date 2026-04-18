// Custom toast system with auto-dismiss, max 3 visible, dedup
import { useState, useEffect } from "react";

const TOAST_LIMIT = 3;
const DURATIONS = { default: 3000, info: 5000, destructive: 6000 };
const DEDUP_WINDOW = 1000;

const actionTypes = {
  ADD_TOAST: "ADD_TOAST",
  UPDATE_TOAST: "UPDATE_TOAST",
  DISMISS_TOAST: "DISMISS_TOAST",
  REMOVE_TOAST: "REMOVE_TOAST",
};

let count = 0;
function genId() {
  count = (count + 1) % Number.MAX_VALUE;
  return count.toString();
}

// Track recent toast texts for dedup
const recentToasts = new Map();

const dismissTimeouts = new Map();
const removeTimeouts = new Map();

function scheduleDismiss(toastId, duration) {
  if (dismissTimeouts.has(toastId)) return;
  const timeout = setTimeout(() => {
    dismissTimeouts.delete(toastId);
    dispatch({ type: actionTypes.DISMISS_TOAST, toastId });
  }, duration);
  dismissTimeouts.set(toastId, timeout);
}

function scheduleRemove(toastId) {
  if (removeTimeouts.has(toastId)) return;
  const timeout = setTimeout(() => {
    removeTimeouts.delete(toastId);
    dispatch({ type: actionTypes.REMOVE_TOAST, toastId });
  }, 300); // allow animation
  removeTimeouts.set(toastId, timeout);
}

function clearTimers(toastId) {
  if (dismissTimeouts.has(toastId)) {
    clearTimeout(dismissTimeouts.get(toastId));
    dismissTimeouts.delete(toastId);
  }
  if (removeTimeouts.has(toastId)) {
    clearTimeout(removeTimeouts.get(toastId));
    removeTimeouts.delete(toastId);
  }
}

export const reducer = (state, action) => {
  switch (action.type) {
    case actionTypes.ADD_TOAST: {
      let toasts = [action.toast, ...state.toasts];
      // Evict oldest if over limit
      while (toasts.length > TOAST_LIMIT) {
        const oldest = toasts[toasts.length - 1];
        clearTimers(oldest.id);
        toasts = toasts.slice(0, -1);
      }
      return { ...state, toasts };
    }

    case actionTypes.UPDATE_TOAST:
      return {
        ...state,
        toasts: state.toasts.map((t) =>
          t.id === action.toast.id ? { ...t, ...action.toast } : t
        ),
      };

    case actionTypes.DISMISS_TOAST: {
      const { toastId } = action;
      if (toastId) {
        scheduleRemove(toastId);
      } else {
        state.toasts.forEach((t) => scheduleRemove(t.id));
      }
      return {
        ...state,
        toasts: state.toasts.map((t) =>
          t.id === toastId || toastId === undefined ? { ...t, open: false } : t
        ),
      };
    }

    case actionTypes.REMOVE_TOAST:
      if (action.toastId === undefined) return { ...state, toasts: [] };
      return {
        ...state,
        toasts: state.toasts.filter((t) => t.id !== action.toastId),
      };
  }
};

const listeners = [];
let memoryState = { toasts: [] };

function dispatch(action) {
  memoryState = reducer(memoryState, action);
  listeners.forEach((listener) => listener(memoryState));
}

function toast({ ...props }) {
  // Dedup: skip if same title within DEDUP_WINDOW
  const dedupKey = props.title || props.description || '';
  if (dedupKey) {
    const lastTime = recentToasts.get(dedupKey);
    if (lastTime && Date.now() - lastTime < DEDUP_WINDOW) {
      return { id: '', dismiss: () => {}, update: () => {} };
    }
    recentToasts.set(dedupKey, Date.now());
    // Cleanup old entries
    if (recentToasts.size > 50) {
      const now = Date.now();
      for (const [k, v] of recentToasts) {
        if (now - v > DEDUP_WINDOW * 2) recentToasts.delete(k);
      }
    }
  }

  const id = genId();
  const variant = props.variant || 'default';
  const duration = props.duration || DURATIONS[variant] || DURATIONS.default;

  const update = (p) => dispatch({ type: actionTypes.UPDATE_TOAST, toast: { ...p, id } });
  const dismiss = () => dispatch({ type: actionTypes.DISMISS_TOAST, toastId: id });

  dispatch({
    type: actionTypes.ADD_TOAST,
    toast: {
      ...props,
      id,
      open: true,
      variant,
      onOpenChange: (open) => { if (!open) dismiss(); },
    },
  });

  // Auto-dismiss
  scheduleDismiss(id, duration);

  return { id, dismiss, update };
}

function useToast() {
  const [state, setState] = useState(memoryState);

  useEffect(() => {
    listeners.push(setState);
    return () => {
      const index = listeners.indexOf(setState);
      if (index > -1) listeners.splice(index, 1);
    };
  }, [state]);

  return {
    ...state,
    toast,
    dismiss: (toastId) => dispatch({ type: actionTypes.DISMISS_TOAST, toastId }),
  };
}

export { useToast, toast };