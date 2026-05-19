import { useState, useCallback } from "react";

let toastFn = null;

export function useToast() {
  const showToast = useCallback((msg, type = "success") => {
    if (toastFn) toastFn(msg, type);
  }, []);
  return { showToast };
}

export function ToastProvider() {
  const [toasts, setToasts] = useState([]);

  toastFn = (msg, type) => {
    const id = Date.now();
    setToasts((t) => [...t, { id, msg, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3000);
  };

  return (
    <div className="toast-container">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.type}`}>{t.msg}</div>
      ))}
    </div>
  );
}
