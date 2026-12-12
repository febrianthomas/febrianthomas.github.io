"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { motion, useReducedMotion } from "motion/react";
import { useState, type ReactNode } from "react";
import { LoadingIndicator } from "@/ui/components/LoadingIndicator/LoadingIndicator";

type ConfirmDialogProps = {
  trigger: ReactNode;
  title: string;
  description: string;
  cancelLabel: string;
  confirmLabel: string;
  pendingLabel: string;
  errorMessage: string | ((error: unknown) => string);
  onConfirm: () => Promise<void>;
};

export function ConfirmDialog({
  trigger,
  title,
  description,
  cancelLabel,
  confirmLabel,
  pendingLabel,
  errorMessage,
  onConfirm,
}: ConfirmDialogProps) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const reducedMotion = useReducedMotion();

  async function confirm() {
    setPending(true);
    setError("");
    try {
      await onConfirm();
      setOpen(false);
    } catch (confirmError) {
      setError(typeof errorMessage === "function" ? errorMessage(confirmError) : errorMessage);
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!pending) {
          setOpen(nextOpen);
          setError("");
        }
      }}
    >
      <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-60 bg-zinc-950/50" />
        <div className="pointer-events-none fixed inset-0 z-70 flex items-center justify-center p-6">
          <Dialog.Content
            asChild
            role="alertdialog"
            onEscapeKeyDown={(event) => {
              if (pending) event.preventDefault();
            }}
            onPointerDownOutside={(event) => event.preventDefault()}
            onInteractOutside={(event) => event.preventDefault()}
          >
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              className="surface-shadow pointer-events-auto w-full max-w-sm rounded-3xl bg-white p-7 text-zinc-950 focus:outline-hidden dark:bg-zinc-900 dark:text-zinc-50"
            >
              <Dialog.Title className="text-3xl font-bold">{title}</Dialog.Title>
              <Dialog.Description className="mt-3 leading-6 text-zinc-600 dark:text-zinc-300">
                {description}
              </Dialog.Description>
              {error && (
                <p role="alert" className="mt-4 text-sm text-red-700 dark:text-red-400">
                  {error}
                </p>
              )}
              <div className="mt-7 flex flex-wrap justify-end gap-3">
                <Dialog.Close asChild>
                  <button
                    type="button"
                    disabled={pending}
                    className="min-h-11 rounded-full px-5 text-sm hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50 dark:hover:bg-zinc-800"
                  >
                    {cancelLabel}
                  </button>
                </Dialog.Close>
                <button
                  type="button"
                  onClick={confirm}
                  disabled={pending}
                  className="min-h-11 rounded-full bg-zinc-900 px-5 text-sm text-white hover:bg-zinc-700 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
                >
                  {pending ? <LoadingIndicator label={pendingLabel} /> : confirmLabel}
                </button>
              </div>
            </motion.div>
          </Dialog.Content>
        </div>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
