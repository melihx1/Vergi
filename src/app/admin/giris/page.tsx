import type { Metadata } from "next";
import { ActionForm } from "@/components/admin/action-form";
import { Card, inputClass } from "@/components/ui/primitives";
import { loginAction } from "@/server/admin-actions";

export const metadata: Metadata = { title: "Yönetici girişi", robots: { index: false, follow: false } };

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-sm px-4 py-16">
      <Card className="p-6">
        <h1 className="mb-4 text-xl font-semibold">Yönetici girişi</h1>
        <ActionForm action={loginAction} submitLabel="Giriş yap">
          <label className="block text-sm">E-posta<input name="email" type="email" required autoComplete="username" className={inputClass + " mt-1"} /></label>
          <label className="block text-sm">Şifre<input name="password" type="password" required autoComplete="current-password" className={inputClass + " mt-1"} /></label>
        </ActionForm>
      </Card>
    </div>
  );
}
