import Link from "next/link";
import type { ReactNode } from "react";

export type AdminTab = "profile" | "social" | "links" | "gallery";

const TABS: readonly { id: AdminTab; label: string; href: string }[] = [
  { id: "profile", label: "Profile", href: "/admin/profile" },
  { id: "social", label: "Social", href: "/admin/social" },
  { id: "links", label: "Links", href: "/admin/links" },
  { id: "gallery", label: "Gallery", href: "/admin/gallery" },
];

export type AdminShellProps = {
  active: AdminTab;
  children: ReactNode;
  logoutAction?: () => void | Promise<void>;
};

export function AdminShell({
  active,
  children,
  logoutAction,
}: AdminShellProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-cream text-ink">
      <header className="sticky top-0 z-[3] border-b border-sand-shadow bg-cream px-4 pt-3.5 pb-2.5 md:bg-card md:px-7 md:py-3.5">
        <div className="flex flex-wrap items-center gap-2.5 md:gap-3">
          <div className="flex flex-col md:flex-row md:items-center md:gap-3">
            <p className="text-xs text-muted md:font-brand md:text-[22px] md:tracking-[0.12em] md:text-white md:[-webkit-text-stroke:4px_var(--color-forest)] md:[paint-order:stroke_fill]">
              Kret4zx
            </p>
            <h1 className="font-hand text-2xl font-normal leading-[1.2] text-forest md:text-[22px]">
              แก้ไขข้อมูล
            </h1>
          </div>

          <nav
            aria-label="เมนูแก้ไขข้อมูล"
            className="order-last mt-1 grid w-full grid-cols-4 gap-1 rounded-[14px] bg-divider p-1 md:order-none md:mt-0 md:flex md:w-auto md:flex-1 md:flex-wrap md:justify-center md:gap-1.5 md:rounded-none md:bg-transparent md:p-0"
          >
            {TABS.map((tab) => {
              const isActive = tab.id === active;

              return (
                <Link
                  key={tab.id}
                  href={tab.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex h-10 items-center justify-center gap-2 rounded-[10px] text-sm font-semibold md:min-h-11 md:rounded-xl md:border md:px-4 md:text-[15px] ${
                    isActive
                      ? "bg-card text-forest-deep shadow-[0_1px_0_var(--color-sand-light)] md:border-forest md:bg-forest md:text-card md:shadow-none"
                      : "text-muted md:border-sand-shadow md:bg-card md:text-ink"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`hidden size-[7px] rounded-full md:inline-block ${
                      isActive ? "bg-sage-light" : "bg-sand"
                    }`}
                  />
                  {tab.label}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-2 md:ml-0 md:gap-3">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-11 items-center gap-1.5 rounded-xl border border-sand bg-card px-3.5 text-sm font-semibold text-forest md:bg-white md:px-4"
            >
              <svg
                aria-hidden="true"
                focusable="false"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="md:hidden"
              >
                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              <svg
                aria-hidden="true"
                focusable="false"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="hidden md:block"
              >
                <path d="M14 3h7v7" />
                <path d="M10 14L21 3" />
                <path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5" />
              </svg>
              <span className="md:hidden">ดูหน้าเว็บ</span>
              <span className="hidden md:inline">เปิดหน้าเว็บจริง</span>
            </a>

            <form action={logoutAction}>
              <button
                type="submit"
                aria-label="ออกจากระบบ"
                className="flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-sand bg-card px-3 text-sm font-semibold text-forest md:bg-white md:px-4"
              >
                <svg
                  aria-hidden="true"
                  focusable="false"
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <path d="M16 17l5-5-5-5" />
                  <path d="M21 12H9" />
                </svg>
                <span className="hidden md:inline">ออกจากระบบ</span>
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[920px] flex-1 px-4 pt-4 pb-10 md:px-7 md:pt-6 md:pb-12">
        {children}
      </main>
    </div>
  );
}
