"use client";
import { Suspense, createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, AlertCircle, X } from "lucide-react";

type ToastTone = "success" | "error";
type ToastItem = { id: number; tone: ToastTone; message: string };
const Ctx = createContext<{ push: (message: string, tone?: ToastTone) => void }>({ push: () => {} });
export const useToast = () => useContext(Ctx);

// Admin actions finish by redirecting with ?msg=. Messages that explain why nothing happened are shown as errors.
const looksLikeError = (m: string) => /\b(not|no longer|cannot|can't|already|must)\b|^(No |Assign a regular|Invalid|Something went wrong|Unable)/i.test(m);

/** Toasts appear bottom-right (full width at the bottom on phones) and never move the page. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const next = useRef(1);
  const push = useCallback((message: string, tone: ToastTone = "success") => {
    const id = next.current++;
    setItems(l => [...l.slice(-2), { id, tone, message }]);
    setTimeout(() => setItems(l => l.filter(t => t.id !== id)), tone === "error" ? 10000 : 6000);
  }, []);
  return (
    <Ctx.Provider value={{ push }}>
      {children}
      <Suspense><MessageFromUrl push={push} /></Suspense>
      <div className="pointer-events-none fixed inset-x-3 bottom-3 z-[70] flex flex-col items-stretch gap-2 sm:inset-x-auto sm:right-5 sm:bottom-5 sm:w-96">
        {items.map(t => (
          <div key={t.id} role={t.tone === "error" ? "alert" : "status"} className="adm-pop pointer-events-auto flex items-start gap-3 rounded-xl border border-adm-line bg-white p-3.5 text-sm shadow-adm-lg">
            {t.tone === "error" ? <AlertCircle size={18} className="mt-0.5 shrink-0 text-red-700" aria-hidden="true" /> : <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-green-700" aria-hidden="true" />}
            <p className="min-w-0 flex-1 break-words text-ink">{t.message}</p>
            <button type="button" aria-label="Dismiss" onClick={() => setItems(l => l.filter(x => x.id !== t.id))} className="rounded p-0.5 text-adm-text-2 hover:text-ink"><X size={16} aria-hidden="true" /></button>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

/** Turns ?msg=… into a toast once, then removes it from the URL so a refresh does not repeat it. */
function MessageFromUrl({ push }: { push: (m: string, t?: ToastTone) => void }) {
  const sp = useSearchParams(), path = usePathname(), router = useRouter();
  const msg = sp.get("msg");
  useEffect(() => {
    if (!msg) return;
    push(msg, looksLikeError(msg) ? "error" : "success");
    const rest = new URLSearchParams(sp.toString()); rest.delete("msg");
    const q = rest.toString();
    router.replace(q ? `${path}?${q}` : path, { scroll: false });
  }, [msg]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
