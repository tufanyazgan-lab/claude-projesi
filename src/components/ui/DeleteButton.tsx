"use client";

import { dangerButtonClass } from "@/lib/ui";

export function DeleteButton({
  action,
  confirmMessage,
  label = "Sil",
}: {
  action: () => Promise<void>;
  confirmMessage: string;
  label?: string;
}) {
  return (
    <form
      action={async () => {
        if (typeof window !== "undefined" && !window.confirm(confirmMessage)) {
          return;
        }
        await action();
      }}
    >
      <button type="submit" className={dangerButtonClass}>
        {label}
      </button>
    </form>
  );
}
