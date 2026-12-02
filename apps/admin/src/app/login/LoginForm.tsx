"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { loginSchema } from "@Christus-Veritas-Technologies/validators/admin";
import { Input } from "@Christus-Veritas-Technologies/brand/components/Fields";
import { Button } from "@Christus-Veritas-Technologies/brand/components/Button";
import { c } from "@Christus-Veritas-Technologies/brand/tokens";

import { api, call, errorsOf } from "@/lib/api";
import { fieldErrors } from "@/lib/form";

export function LoginForm() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => { setForm((f) => ({ ...f, [k]: e.target.value })); setErrors(({ [k]: _, form: __, ...rest }) => rest); };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = loginSchema.safeParse(form);
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setSending(true);
    try {
      await call(api.auth.login.$post({ json: parsed.data }));
      // Only follow same-site paths.
      router.replace((next?.startsWith("/") && !next.startsWith("//") ? next : "/") as "/");
      router.refresh();
    } catch (err) {
      setErrors(errorsOf(err));
      setSending(false);
    }
  };

  return (
    <form noValidate onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      <Input label="Email" type="email" autoComplete="username" placeholder="you@christusveritastech.co.zw" value={form.email} onChange={set("email")} error={errors.email} autoFocus />
      <Input label="Password" type="password" autoComplete="current-password" placeholder="••••••••" value={form.password} onChange={set("password")} error={errors.password} />
      <AnimatePresence>
        {errors.form && (
          <motion.p role="alert" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0, x: [0, -6, 6, -3, 3, 0] }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}
            style={{ margin: 0, padding: "14px 16px", borderRadius: 14, background: "#FFF5F5", border: `1.5px solid ${c.error}`, color: "#C4332F", font: "500 14px/1.4 var(--font-sora), sans-serif" }}>
            {errors.form}
          </motion.p>
        )}
      </AnimatePresence>
      <Button type="submit" variant="neon" size="lg" dot full disabled={sending}>{sending ? "Signing in…" : "Sign in"}</Button>
    </form>
  );
}
