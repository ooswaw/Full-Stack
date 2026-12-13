import { createContext, useCallback, useContext, useMemo, useReducer } from 'react';

const ToastContext = createContext(null);

function reducer(state, action) {
  if (action.type === 'ADD') return [...state, action.toast];
  if (action.type === 'DISMISS') return state.filter((t) => t.id !== action.id);
  return state;
}

let nextId = 1;

export function ToastProvider({ children }) {
  const [toasts, dispatch] = useReducer(reducer, []);

  const dismiss = useCallback((id) => dispatch({ type: 'DISMISS', id }), []);
  const notify = useCallback(
    (message, tone = 'ok') => {
      const id = nextId++;
      dispatch({ type: 'ADD', toast: { id, message, tone } });
      setTimeout(() => dismiss(id), 3800);
    },
    [dismiss],
  );

  const value = useMemo(() => ({ toasts, notify, dismiss }), [toasts, notify, dismiss]);
  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>;
}

export const useToast = () => useContext(ToastContext);
