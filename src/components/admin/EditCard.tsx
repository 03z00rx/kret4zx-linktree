import type { ReactNode } from "react";
import { SaveBar } from "@/components/admin/SaveBar";

export type EditCardProps = {
  title: string;
  header?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
};

export function EditCard({ title, header, children, footer }: EditCardProps) {
  return (
    <section className="flex flex-col gap-3.5 rounded-[18px] border border-sand-light bg-card p-4 md:p-5">
      {header !== undefined ? (
        header
      ) : title ? (
        <h2 className="font-hand text-xl font-normal text-forest md:hidden">
          {title}
        </h2>
      ) : null}
      {children}
      {footer === undefined ? <SaveBar /> : footer}
    </section>
  );
}
