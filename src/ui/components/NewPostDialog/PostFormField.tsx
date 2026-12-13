"use client";

import type { ReactNode } from "react";

export function PostFormField({
  id,
  label,
  helpId,
  helpText,
  children,
}: {
  id: string;
  label: string;
  helpId?: string;
  helpText?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm">
        {label}
      </label>
      {children}
      {helpText && (
        <p id={helpId} className="mt-2 text-sm text-zinc-600 dark:text-zinc-300">
          {helpText}
        </p>
      )}
    </div>
  );
}
