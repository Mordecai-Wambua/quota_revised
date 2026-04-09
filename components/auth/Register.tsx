"use client";

import { useState, ChangeEvent, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { register } from "@/lib/api";
import { RegisterFormData, FormField } from "@/components/constants";
import GoogleLoginButton from "@/components/auth/GoogleLoginButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

export const Register = () => {
  const router = useRouter();

  const [formData, setFormData] = useState<RegisterFormData>({
    email: "",
    password1: "",
    password2: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null); // global error
  const [errors, setErrors] = useState<Partial<Record<keyof RegisterFormData, string[]>>>({}); // field errors

  // clear field + global errors when typing
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;

    setFormData((prev) => ({ ...prev, [id]: value }));

    // clear error for this specific field
    if (errors[id as keyof RegisterFormData]) {
      setErrors((prev) => {
        const updated = { ...prev };
        delete updated[id as keyof RegisterFormData];
        return updated;
      });
    }

    // also clear global error if any
    if (error) {
      setError(null);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    // 1. Client-Side Whitespace Validation
    if (!formData.email.trim() || !formData.password1.trim() || !formData.password2.trim()) {
      setError("Please fill out all fields with valid characters.");
      return;
    }

    setLoading(true);
    setError(null);
    setErrors({});

    try {
      // 2. Password Match Validation
      if (formData.password1 !== formData.password2) {
        setErrors({ password2: ["Passwords do not match"] });
        setLoading(false);
        return;
      }

      // Minimal payload: Only email and password
      const payload = {
        email: formData.email,
        password: formData.password1,
      };

      await register(payload as any);
      router.replace("/login?registered=1");
    } catch (err: any) {
      if (err.fieldErrors) {
        setErrors(err.fieldErrors);
      }

      if (err.nonFieldError) {
        setError(err.nonFieldError);
      } else if (!err.fieldErrors) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("An unexpected error occurred.");
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const formFields: FormField[] = [
    { id: "email", label: "Email", type: "email", placeholder: "Enter your email", autoFocus: true },
    { id: "password1", label: "Password", type: "password", placeholder: "Create a password" },
    { id: "password2", label: "Confirm Password", type: "password", placeholder: "Repeat password" },
  ];

  return (
    <div className="flex h-full flex-col items-center justify-center my-auto p-4 md:p-8">
      <Link href="/" className="mb-8 flex items-center gap-2">
        <span className="hidden md:block font-serif text-3xl font-bold tracking-tight">Quota</span>
      </Link>
      <Card className="mx-auto max-w-sm w-full border-0 shadow-none md:border md:shadow-sm">
        <CardHeader>
          <CardTitle className="text-2xl font-serif text-center">Join Quota</CardTitle>
          <CardDescription className="text-center">
            Create an account to start writing and reading
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {/* Global Error */}
            {error && (
              <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive text-center">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="grid gap-4">
              {formFields.map(({ id, label, type, placeholder, autoFocus }) => (
                <div key={id} className="grid gap-2">
                  <Label htmlFor={id}>{label}</Label>
                  <Input
                    id={id}
                    type={type}
                    placeholder={placeholder}
                    autoFocus={autoFocus}
                    value={formData[id]}
                    onChange={handleChange}
                    className={errors[id] ? "border-destructive focus-visible:ring-destructive" : ""}
                    required
                  />
                  {errors[id] && (
                    <div className="text-destructive text-[10px] sm:text-xs">
                      {errors[id]?.map((msg, idx) => (
                        <p key={idx}>{msg}</p>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              <Button type="submit" disabled={loading} className="w-full">
                {loading ? "Creating account..." : "Create Account"}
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

            {/* Pass setError to utilize the global error banner */}
            <GoogleLoginButton setError={setError} />

          </div>
        </CardContent>
        <CardFooter>
          <div className="text-center text-sm text-muted-foreground w-full">
            Already have an account?{" "}
            <Link
              href="/login"
              className="underline underline-offset-4 hover:text-primary transition-colors"
            >
              Sign in
            </Link>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
};