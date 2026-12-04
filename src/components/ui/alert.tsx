import { AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

export function Alert({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-lg border border-border bg-card p-4", className)} {...props} />;
}

export function AlertTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h4 className={cn("font-heading text-sm font-semibold", className)} {...props} />;
}

export function AlertDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("mt-1 text-sm text-muted", className)} {...props} />;
}

export function WarningAlert({ title, description }: { title: string; description: string }) {
  return (
    <Alert className="flex gap-3">
      <AlertTriangle className="mt-0.5 h-4 w-4 text-accent" />
      <div>
        <AlertTitle>{title}</AlertTitle>
        <AlertDescription>{description}</AlertDescription>
      </div>
    </Alert>
  );
}
