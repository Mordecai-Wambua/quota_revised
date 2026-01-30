import { Login } from "@/components/auth/Login";
import { Suspense } from "react";

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen grid place-items-center">Loading...</div>}>
      <Login />
    </Suspense>
  );
}
