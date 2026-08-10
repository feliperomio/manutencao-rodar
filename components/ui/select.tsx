import * as React from "react";
import { cn } from "@/lib/utils";

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={cn(
        "h-10 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none ring-[#ff8a00] focus:border-[#ff8a00] focus:ring-2",
        props.className
      )}
    />
  );
}
