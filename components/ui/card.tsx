import * as React from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-md border border-[#2b3038] bg-[#1a1d23] p-4 text-[#f5f7fa] sm:p-5", className)} {...props} />;
}

export function StatCard({ label, value, tone = "default" }: { label: string; value: string | number; tone?: "default" | "ok" | "warn" | "danger" }) {
  return (
    <Card className="p-4">
      <p className="text-sm text-[#a8b0bd]">{label}</p>
      <p
        className={cn(
          "mt-2 break-words text-xl font-semibold sm:text-2xl",
          tone === "ok" && "text-[#3ddc97]",
          tone === "warn" && "text-[#ffb86b]",
          tone === "danger" && "text-red-600"
        )}
      >
        {value}
      </p>
    </Card>
  );
}
