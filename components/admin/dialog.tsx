"use client";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useFormStatus } from "react-dom";
import { Loader2, X } from "lucide-react";
import { Button, IconButton, type ButtonVariant } from "./button";

/** Opens a native <dialog> as a modal. The browser gives us focus trapping, Escape to close and inert background. */
function useModal(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDialogElement>(null);
  const prev = useRef<Element | null>(null);
  useEffect(() => {
    const d = ref.current; if (!d) return;
    if (open && !d.open) { prev.current = document.activeElement; d.showModal(); }
    if (!open && d.open) d.close();
  }, [open]);
  useEffect(() => {
    const d = ref.current; if (!d) return;
    const onDialogClose = () => { onClose(); (prev.current as HTMLElement | null)?.focus?.(); };
    d.addEventListener("close", onDialogClose);
    return () => d.removeEventListener("close", onDialogClose);
  }, [onClose]);
  // Clicking the dimmed backdrop (the dialog element itself) closes it.
  const onClick = (e: React.MouseEvent<HTMLDialogElement>) => { if (e.target === e.currentTarget) e.currentTarget.close(); };
  return { ref, onClick };
}

/** A small centred dialog for confirmations. The buttons go in `footer`. */
export function ConfirmDialog({ open, onClose, title, children, footer }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer: ReactNode }) {
  const { ref, onClick } = useModal(open, onClose);
  const id = useId();
  return (
    <dialog ref={ref} onClick={onClick} aria-labelledby={id} className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl bg-white p-0 shadow-adm-lg">
      <div className="adm-pop p-5">
        <h2 id={id} className="text-base font-semibold text-ink">{title}</h2>
        <div className="mt-2 text-sm text-adm-text-2">{children}</div>
        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">{footer}</div>
      </div>
    </dialog>
  );
}

function Submit({ variant, children }: { variant: ButtonVariant; children: ReactNode }) {
  const { pending } = useFormStatus(); // disables the button after the first click, so nothing is submitted twice
  return <Button type="submit" variant={variant} disabled={pending} aria-busy={pending}>{pending && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}{pending ? "Working…" : children}</Button>;
}

/**
 * A button that asks "are you sure?" before running a server action.
 * The action only runs on Confirm, and the page redirects with a message afterwards, which shows as a toast.
 */
export function ConfirmForm({ action, fields, trigger, title, body, confirmLabel, tone = "primary", triggerVariant = "secondary", triggerSize = "sm", children, triggerClassName }: {
  action: (formData: FormData) => void | Promise<void>; fields: Record<string, string>;
  trigger: ReactNode; title: string; body: ReactNode; confirmLabel: string;
  tone?: "primary" | "danger"; triggerVariant?: ButtonVariant; triggerSize?: "sm" | "md"; children?: ReactNode; triggerClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant={triggerVariant} size={triggerSize} onClick={() => setOpen(true)} className={triggerClassName}>{trigger}</Button>
      <ConfirmDialog open={open} onClose={() => setOpen(false)} title={title}
        footer={null}>
        <form action={action}>
          {Object.entries(fields).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
          <div>{body}</div>
          {children && <div className="mt-3">{children}</div>}
          <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Submit variant={tone}>{confirmLabel}</Submit>
          </div>
        </form>
      </ConfirmDialog>
    </>
  );
}

/**
 * A panel that slides in from the right. Two ways to use it:
 *  - `closeHref`: the page decides (for example from ?panel=assign) and closing navigates back to that URL.
 *  - `open` + `onClose`: controlled by client state.
 */
export function SlideOver({ title, description, closeHref, open = true, onClose, children }: { title: string; description?: string; closeHref?: string; open?: boolean; onClose?: () => void; children: ReactNode }) {
  const router = useRouter();
  const close = () => { if (closeHref) router.replace(closeHref, { scroll: false }); onClose?.(); };
  const { ref, onClick } = useModal(open, close);
  const id = useId();
  return (
    <dialog ref={ref} onClick={onClick} aria-labelledby={id} className="m-0 ml-auto h-dvh max-h-none w-full max-w-lg bg-white p-0 shadow-adm-lg">
      <div className="adm-slide flex h-full flex-col">
        <header className="flex items-start justify-between gap-3 border-b border-adm-line px-5 py-4">
          <div><h2 id={id} className="text-base font-semibold text-ink">{title}</h2>{description && <p className="mt-0.5 text-[13px] text-adm-text-2">{description}</p>}</div>
          <IconButton icon={X} label="Close panel" onClick={() => ref.current?.close()} />
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>
      </div>
    </dialog>
  );
}
