"use client";

import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useMutation } from "@tanstack/react-query";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/store/auth.store";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Stethoscope,
  Loader2,
  ArrowLeft,
  Eye,
  EyeOff,
  HeartPulse,
  Shield,
  Zap,
  Lock,
  Mail,
} from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";
import Image from "next/image";

const schema = yup.object({
  email: yup.string().email("Invalid email").required("Email is required"),
  password: yup.string().required("Password is required"),
});

type FormData = yup.InferType<typeof schema>;

export default function SignInPage() {
  const router = useRouter();
  const { isAuthenticated, user, setAuth } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    if (isAuthenticated && user) {
      router.replace(
        user.role === "DOCTOR" ? "/doctor/dashboard" : "/lab/dashboard",
      );
    }
  }, [isAuthenticated, user, router]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: yupResolver(schema),
  });

  const mutation = useMutation({
    mutationFn: authService.login,
    onSuccess: (data) => {
      if (data.success && data.data) {
        setAuth(data.data.user, data.data.token);
        toast.success("Welcome back!");
        router.push(
          data.data.user.role === "DOCTOR"
            ? "/doctor/dashboard"
            : "/lab/dashboard",
        );
      }
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Sign in failed");
    },
  });

  const onSubmit = (data: FormData) => {
    mutation.mutate(data);
  };

  return (
    <div className="min-h-screen flex bg-background">
      {/* ── Left Panel — Branding ──────────────────────────── */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-primary/[0.08] via-primary/[0.03] to-transparent">
        {/* Decorative blurs */}
        <div className="absolute inset-0">
          <div className="absolute -right-20 -top-20 h-96 w-96 rounded-full bg-primary/[0.06]" />
          <div className="absolute -left-16 bottom-1/4 h-72 w-72 rounded-full bg-doctor/[0.05]" />
          <div className="absolute right-1/4 -bottom-16 h-56 w-56 rounded-full bg-primary/[0.04]" />
        </div>

        <div className="relative flex flex-col justify-between p-12 w-full">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2.5 font-bold text-xl"
          >
            <div className="h-16 w-16 rounded-lg overflow-hidden flex items-center flex-shrink-0">
                            <Image
                              src="/assets/2.png"
                              alt="Medissist"
                              width={120}
                              height={48}
                              className="h-12 w-auto"
                            />
                          </div>
            <span className="tracking-tight text-xl">Medissist</span>
          </Link>

          {/* Hero content */}
          <div className="space-y-8 max-w-md">
            <div className="space-y-4">
              <h2 className="text-4xl font-bold tracking-tight leading-tight">
                Healthcare <span className="text-primary">simplified</span>
                <br />
                for everyone.
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Streamline your practice with intelligent patient management,
                lab integrations, and real-time reporting — all in one platform.
              </p>
            </div>

            {/* Trust points */}
            <div className="space-y-4">
              {[
                {
                  icon: Shield,
                  title: "HIPAA Compliant",
                  desc: "Enterprise-grade security for patient data",
                },
                {
                  icon: Zap,
                  title: "Real-time Updates",
                  desc: "Instant lab results and notifications",
                },
                {
                  icon: Stethoscope,
                  title: "Built for Clinicians",
                  desc: "Designed by doctors, for doctors",
                },
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-3">
                  <div className="h-9 w-9 shrink-0 rounded-xl bg-primary/10 flex items-center justify-center mt-0.5">
                    <item.icon className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{item.title}</p>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom */}
          <p className="text-xs text-muted-foreground/60">
            © {new Date().getFullYear()} Medissist. All rights reserved.
          </p>
        </div>
      </div>

      {/* ── Right Panel — Sign In Form ─────────────────────── */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-8 relative">
        {/* Subtle bg pattern for mobile */}
        <div className="absolute inset-0 opacity-[0.02] lg:hidden">
          <div className="absolute -right-12 -top-12 h-64 w-64 rounded-full bg-primary" />
          <div className="absolute -left-8 -bottom-8 h-48 w-48 rounded-full bg-doctor" />
        </div>

        <div className="relative w-full max-w-md space-y-6">
          {/* Back button */}
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground hover:text-foreground gap-2 -ml-2"
            asChild
          >
            <Link href="/">
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Link>
          </Button>

          {/* Mobile logo */}
          <div className="flex items-center gap-2.5 lg:hidden">
            <div className="h-9 w-9 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/25">
              <HeartPulse className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-bold text-xl tracking-tight">Medissist</span>
          </div>

          {/* Sign in card */}
          <Card className="border shadow-lg shadow-black/[0.04]">
            <CardHeader className="text-center pb-2 pt-8 px-8">
              <div className="mx-auto h-16 w-16 rounded-2xl bg-gradient-to-br from-primary/15 to-primary/5 flex items-center justify-center mb-5 border border-primary/10 shadow-sm">
                <Stethoscope className="h-8 w-8 text-primary" />
              </div>
              <CardTitle className="text-2xl font-bold tracking-tight">
                Welcome back
              </CardTitle>
              <CardDescription className="text-sm mt-1.5">
                Sign in to your Medissist account
              </CardDescription>
            </CardHeader>

            <CardContent className="px-8 pb-8 pt-4">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                {/* Email */}
                <div className="space-y-2">
                  <label
                    htmlFor="email"
                    className="text-sm font-medium flex items-center gap-1.5"
                  >
                    <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                    Email Address
                  </label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="doctor@example.com"
                    {...register("email")}
                    className={`h-11 transition-shadow focus-visible:shadow-md ${
                      errors.email
                        ? "border-destructive focus-visible:ring-destructive"
                        : "focus-visible:border-primary/40"
                    }`}
                  />
                  {errors.email && (
                    <p className="text-xs text-destructive font-medium flex items-center gap-1">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                {/* Password */}
                <div className="space-y-2">
                  <label
                    htmlFor="password"
                    className="text-sm font-medium flex items-center gap-1.5"
                  >
                    <Lock className="h-3.5 w-3.5 text-muted-foreground" />
                    Password
                  </label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      {...register("password")}
                      className={`h-11 pr-11 transition-shadow focus-visible:shadow-md ${
                        errors.password
                          ? "border-destructive focus-visible:ring-destructive"
                          : "focus-visible:border-primary/40"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-0.5 rounded-md hover:bg-muted/50"
                      tabIndex={-1}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-xs text-destructive font-medium flex items-center gap-1">
                      {errors.password.message}
                    </p>
                  )}
                </div>

                {/* Submit */}
                <Button
                  type="submit"
                  className="w-full h-11 text-sm font-semibold shadow-md shadow-primary/15 hover:shadow-lg hover:shadow-primary/20 transition-all"
                  disabled={mutation.isPending}
                >
                  {mutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    "Sign In"
                  )}
                </Button>

                {/* Divider */}
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-border/60" />
                  </div>
                  <div className="relative flex justify-center text-xs">
                    <span className="bg-card px-3 text-muted-foreground">
                      New to Medissist?
                    </span>
                  </div>
                </div>

                {/* Register link */}
                <Button
                  variant="outline"
                  className="w-full h-10 text-sm border-border/60 hover:border-primary/30 hover:text-primary hover:bg-primary/5 transition-all"
                  asChild
                >
                  <Link href="/auth/register">Create an account</Link>
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Footer trust badges */}
          <div className="flex items-center justify-center gap-6 pt-2">
            {[
              { icon: Shield, label: "Secure" },
              { icon: Zap, label: "Fast" },
              { icon: Lock, label: "Private" },
            ].map((badge) => (
              <div
                key={badge.label}
                className="flex items-center gap-1.5 text-muted-foreground/50"
              >
                <badge.icon className="h-3 w-3" />
                <span className="text-[11px] font-medium">{badge.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
