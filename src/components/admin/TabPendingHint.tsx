"use client";

import { useLinkStatus } from "next/link";

export function TabPendingHint({ active }: { active: boolean }) {
  const { pending } = useLinkStatus();

  if (pending) {
    return (
      <span
        aria-hidden="true"
        className="inline-block size-[7px] shrink-0 animate-pulse rounded-full bg-olive motion-reduce:animate-none"
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`hidden size-[7px] shrink-0 rounded-full md:inline-block ${
        active ? "bg-sage-light" : "bg-sand"
      }`}
    />
  );
}
