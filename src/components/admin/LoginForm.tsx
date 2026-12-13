import { Field } from "@/components/admin/Field";

export type LoginFormProps = {
  action?: (formData: FormData) => void | Promise<void>;
  error?: string | null;
  pending?: boolean;
  defaultEmail?: string;
};

export function LoginForm({
  action,
  error,
  pending = false,
  defaultEmail,
}: LoginFormProps) {
  return (
    <form
      action={action}
      className="flex w-full max-w-[360px] flex-col gap-[18px] rounded-[22px] border border-sand-light bg-card px-6 pt-8 pb-7 shadow-[0_3px_0_var(--color-sand-shadow)]"
    >
      <div className="text-center">
        <p className="font-brand text-[30px] tracking-[0.12em] text-white [-webkit-text-stroke:5px_var(--color-forest)] [paint-order:stroke_fill]">
          Kret4zx
        </p>
        <h1 className="mt-1.5 font-hand text-[22px] font-normal text-forest">
          เข้าสู่ระบบแก้ไขข้อมูล
        </h1>
        <p className="mt-1 text-sm text-muted">สำหรับเจ้าของเว็บเท่านั้น</p>
      </div>

      <Field
        id="email"
        name="email"
        label="อีเมล"
        type="email"
        defaultValue={defaultEmail}
        placeholder="name@email.com"
        autoComplete="email"
        required
      />

      <Field
        id="password"
        name="password"
        label="รหัสผ่าน"
        type="password"
        placeholder="••••••••"
        autoComplete="current-password"
        required
      />

      {error ? (
        <p
          role="alert"
          className="rounded-xl border border-danger-line bg-white px-3 py-2 text-sm text-danger"
        >
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="min-h-[52px] cursor-pointer rounded-[14px] bg-forest text-base font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "กำลังเข้าสู่ระบบ…" : "เข้าสู่ระบบ"}
      </button>
    </form>
  );
}
