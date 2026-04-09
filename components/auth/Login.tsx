"use client";

import { useState, ChangeEvent, FormEvent, useEffect } from "react";
import { login } from "@/lib/api";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

import GoogleLoginButton from "@/components/auth/GoogleLoginButton";

interface LoginFormData {
  email: string;
  password: string;
}

interface FormField {
  id: keyof LoginFormData;
  label: string;
  type: string;
  placeholder: string;
  autoFocus?: boolean;
  required?: boolean;
}

export const Login = () => {
  const searchParams = useSearchParams();

  // URL Parameters
  const registered = searchParams.get("registered") === "1";
  const googleError = searchParams.get("error") === "google";
  const errorMsg = searchParams.get("msg");
  const redirectUrl = searchParams.get("redirect"); // Grab the redirect param

  const [error, setError] = useState<string | null>(
    googleError ? decodeURIComponent(errorMsg ?? "Google login failed. Please try again.") : null
  );

  const [formData, setFormData] = useState<LoginFormData>({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!formData.email.trim() || !formData.password.trim()) {
      setError("Please enter both email and password.");
      return; // Abort execution early, no API call is made
    }
    setLoading(true);
    setError(null);

    try {
      // 1. Send credentials. Backend validates and sets HttpOnly cookies.
      await login(formData);

      // 2. Determine where to send them
      const destination = redirectUrl && redirectUrl.startsWith("/") ? redirectUrl : "/profile";

      // 3. HARD REDIRECT
      // This wipes the client state and forces Next.js to run layout.tsx
      // on the server, which reads the new cookies and fetches the profile!
      window.location.href = destination;

    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
      setLoading(false);
    }
  };
  const formFields: FormField[] = [
    {
      id: "email",
      label: "Email",
      type: "email",
      placeholder: "Enter your email",
      autoFocus: true,
      required: true,
    },
    {
      id: "password",
      label: "Password",
      type: "password",
      placeholder: "Enter your password",
      required: true,
    },
  ];

  return (
    <div className="flex h-full flex-col items-center justify-center my-auto p-4 md:p-8">
      <Link href="/" className="md:mb-8 mb-4 flex items-center gap-2">
        <span className="hidden md:block font-serif text-3xl font-bold tracking-tight">Quota</span>
      </Link>
      <Card className="mx-auto max-w-sm w-full border-0 shadow-none md:border md:shadow-sm">
        <CardHeader>
          <CardTitle className="text-2xl font-serif text-center">Welcome back</CardTitle>
          <CardDescription className="text-center">
            Enter your email to sign in to your account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {/* Success Message */}
            {registered && (
              <div className="rounded-md bg-green-500/15 p-3 text-sm text-green-600 dark:text-green-500 text-center">
                Registration successful! You can login now.
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive text-center">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="grid gap-4">
              {formFields.map(({ id, label, type, placeholder, autoFocus, required }) => (
                <div key={id} className="grid gap-2">
                  <Label htmlFor={id}>{label}</Label>
                  <Input
                    id={id}
                    type={type}
                    placeholder={placeholder}
                    autoFocus={autoFocus}
                    required={required}
                    value={formData[id]}
                    onChange={handleChange}
                    disabled={loading}
                  />
                </div>
              ))}

              <Button type="submit" disabled={loading} className="w-full">
                {loading ? "Signing In..." : "Sign In"}
              </Button>
            </form>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">
                  Or continue with
                </span>
              </div>
            </div>

            {/* Pass setError so the button can utilize the main form's error banner */}
            <GoogleLoginButton setError={setError} />
          </div>
        </CardContent>
        <CardFooter>
          <div className="text-center text-sm text-muted-foreground w-full">
            Don&apos;t have an account?{" "}
            <Link
              href="/register"
              className="underline underline-offset-4 hover:text-primary transition-colors"
            >
              Sign up
            </Link>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
};