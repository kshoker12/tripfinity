import React, { useRef, type ReactNode } from "react";
import { useOnClickOutside } from "~/utils/helpers";

interface DialogProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  children: ReactNode;
}

export default function MessageDialog({
  open,
  setOpen,
  children,
}: DialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);

  useOnClickOutside(dialogRef, () => {
    if (open) setOpen(false);
  });

  return (
    open && (
      <>
        {/* 1) Backdrop now covers only the parent (.relative) */}
        <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" />

        {/* 2) Dialog box is absolutely centered INSIDE the parent */}
        <div
          ref={dialogRef}
          className="
            absolute
            flex flex-col
            top-1/2 left-1/2
            -translate-x-1/2 -translate-y-1/2
            overflow-hidden rounded-2xl shadow-gray-600 shadow-md bg-white
            animate-fadeDown ease-out w-[90%]
          "
        >
          <button
            className="self-end p-2"
            onClick={() => setOpen(false)}
          >
            <i className="fas fa-x text-lg text-gray-800 hover:opacity-50 duration-200" />
          </button>

          {children}
        </div>
      </>
    )
  );
}