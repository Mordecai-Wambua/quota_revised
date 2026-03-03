import { Suspense } from "react";
import { Register } from "@/components/auth/Register";
import { Loader2 } from "lucide-react";

export default function RegisterPage() {
  return (
    // The Suspense boundary tells Next.js to skip statically pre-rendering the parts
    // of the tree that depend on the URL search params, preventing the build crash.
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <Register />
    </Suspense>
  );
}

// import { Register } from "@/components/auth/Register";
//
// export default function RegisterPage() {
//   return (
//     <Register />
//   )
// }
