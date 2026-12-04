"use client";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button, IconButton } from "./button";
import { ConfirmDialog, SlideOver } from "./dialog";
import { useToast } from "./toast";

/** The interactive pieces of the style guide: dialog, slide-over and toasts. */
export function StyleguideDemos() {
  const [dlg, setDlg] = useState(false), [slide, setSlide] = useState(false);
  const { push } = useToast();
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button onClick={() => setDlg(true)}>Open confirm dialog</Button>
      <Button onClick={() => setSlide(true)}>Open slide-over</Button>
      <Button onClick={() => push("Cleaner assigned successfully.")}>Success toast</Button>
      <Button onClick={() => push("Unable to complete this action. Please try again.", "error")}>Error toast</Button>
      <ConfirmDialog open={dlg} onClose={() => setDlg(false)} title="Cancel this membership?"
        footer={<><Button onClick={() => setDlg(false)}>Keep membership</Button><Button variant="danger" onClick={() => { setDlg(false); push("Membership cancelled."); }}>Cancel membership</Button></>}>
        Explain what will happen in plain language. Escape, the backdrop and Cancel all close this dialog.
      </ConfirmDialog>
      <SlideOver open={slide} onClose={() => setSlide(false)} title="Slide-over panel" description="For contextual choices that should not leave the page.">
        <p className="text-sm text-adm-text-2">Content scrolls here while the header stays in place.</p>
        <div className="mt-4 flex gap-2"><Button variant="primary" icon={Plus}>Primary</Button><IconButton icon={Trash2} label="Delete" variant="secondary" /></div>
      </SlideOver>
    </div>
  );
}
