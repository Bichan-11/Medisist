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
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { UserRole } from "@/types";
import {
  Stethoscope,
  FlaskConical,
  Loader2,
  ArrowLeft,
  HeartPulse,
  Shield,
  Zap,
  Eye,
  EyeOff,
  User,
  Mail,
  Lock,
  Phone,
  Briefcase,
  Building2,
  CheckCircle2,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import Image from "next/image";

const getSchema = (role: UserRole) =>
  yup.object().shape({
    email: yup.string().email("Invalid email").required("Email is required"),
    password: yup
      .string()
      .min(8, "Password must be at least 8 characters")
      .required("Password is required"),
    name: yup.string().required("Name is required"),
    phone: yup.string().optional(),
    specialization:
      role === "DOCTOR"
        ? yup.string().required("Specialization is required for doctors")
        : yup.string().optional(),
    labName:
      role === "LAB"
        ? yup.string().required("Lab name is required")
        : yup.string().optional(),
    role: yup
      .string()
      .oneOf(["DOCTOR", "LAB"] as const)
      .required(),
  });

interface FormData {
  email: string;
  password: string;
  name: string;
  phone?: string;
  specialization?: string;
  labName?: string;
  role: UserRole;
}

export default function RegisterPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const role = (searchParams.get("role")?.toUpperCase() ||
    "DOCTOR") as UserRole;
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
    resolver: yupResolver(getSchema(role)) as any,
    defaultValues: { role },
  });

  const mutation = useMutation({
    mutationFn: authService.register,
    onSuccess: (data) => {
      if (data.success && data.data) {
        setAuth(data.data.user, data.data.token);
        toast.success("Registration successful!");
        router.push(role === "DOCTOR" ? "/doctor/dashboard" : "/lab/dashboard");
      }
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Registration failed");
    },
  });

  const onSubmit = (data: FormData) => {
    mutation.mutate(data);
  };

  const isDoctorRole = role === "DOCTOR";

  // Role-adaptive colors
  const accent = isDoctorRole ? "doctor" : "lab";

  return (
    <div className="min-h-screen flex bg-background">
      {/* ── Left Panel — Branding ──────────────────────────── */}
      <div
        className={`hidden lg:flex lg:w-[45%] relative overflow-hidden bg-gradient-to-br ${isDoctorRole ? "from-doctor/[0.08] via-doctor/[0.03]" : "from-lab/[0.08] via-lab/[0.03]"} to-transparent`}
      >
        {/* Decorative blurs */}
        <div className="absolute inset-0">
          <div
            className={`absolute -right-20 -top-20 h-96 w-96 rounded-full ${isDoctorRole ? "bg-doctor/[0.06]" : "bg-lab/[0.06]"}`}
          />
          <div className="absolute -left-16 bottom-1/4 h-72 w-72 rounded-full bg-primary/[0.05]" />
          <div
            className={`absolute right-1/4 -bottom-16 h-56 w-56 rounded-full ${isDoctorRole ? "bg-doctor/[0.04]" : "bg-lab/[0.04]"}`}
          />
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
              <div
                className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium ${isDoctorRole ? "border-doctor/20 bg-doctor/5 text-doctor" : "border-lab/20 bg-lab/5 text-lab"}`}
              >
                {isDoctorRole ? (
                  <Stethoscope className="h-3.5 w-3.5" />
                ) : (
                  <FlaskConical className="h-3.5 w-3.5" />
                )}
                {isDoctorRole
                  ? "Doctor Registration"
                  : "Laboratory Registration"}
              </div>
              <h2 className="text-4xl font-bold tracking-tight leading-tight">
                Join the <span className={`text-${accent}`}>Medissist</span>
                <br />
                network today.
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                {isDoctorRole
                  ? "Create your physician account to manage patients, order lab tests, and access comprehensive medical reports — all from one dashboard."
                  : "Register your laboratory to receive test requests, submit results digitally, and connect with healthcare providers seamlessly."}
              </p>
            </div>

            {/* Benefits */}
            <div className="space-y-4">
              {(isDoctorRole
                ? [
                    {
                      icon: Shield,
                      title: "Secure Patient Records",
                      desc: "HIPAA-compliant data management",
                    },
                    {
                      icon: Zap,
                      title: "Instant Lab Integration",
                      desc: "Order tests and receive results digitally",
                    },
                    {
                      icon: Stethoscope,
                      title: "Smart Diagnostics",
                      desc: "Comprehensive consultation tracking",
                    },
                  ]
                : [
                    {
                      icon: Shield,
                      title: "Trusted Network",
                      desc: "Connect with verified healthcare providers",
                    },
                    {
                      icon: Zap,
                      title: "Digital Workflow",
                      desc: "Receive and process test requests online",
                    },
                    {
                      icon: FlaskConical,
                      title: "Result Management",
                      desc: "Submit and track lab results efficiently",
                    },
                  ]
              ).map((item) => (
                <div key={item.title} className="flex items-start gap-3">
                  <div
                    className={`h-9 w-9 shrink-0 rounded-xl ${isDoctorRole ? "bg-doctor/10" : "bg-lab/10"} flex items-center justify-center mt-0.5`}
                  >
                    <item.icon
                      className={`h-4 w-4 ${isDoctorRole ? "text-doctor" : "text-lab"}`}
                    />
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

      {/* ── Right Panel — Registration Form ────────────────── */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-8 relative">
        {/* Subtle bg for mobile */}
        <div className="absolute inset-0 opacity-[0.02] lg:hidden">
          <div
            className={`absolute -right-12 -top-12 h-64 w-64 rounded-full ${isDoctorRole ? "bg-doctor" : "bg-lab"}`}
          />
          <div className="absolute -left-8 -bottom-8 h-48 w-48 rounded-full bg-primary" />
        </div>

        <div className="relative w-full max-w-md space-y-5">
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

          {/* Registration card */}
          <Card className="border shadow-lg shadow-black/[0.04]">
            <CardHeader className="text-center pb-2 pt-7 px-8">
              <div
                className={`mx-auto h-16 w-16 rounded-2xl bg-gradient-to-br ${isDoctorRole ? "from-doctor/15 to-doctor/5 border-doctor/10" : "from-lab/15 to-lab/5 border-lab/10"} flex items-center justify-center mb-4 border shadow-sm`}
              >
                {isDoctorRole ? (
                  <Stethoscope className="h-8 w-8 text-doctor" />
                ) : (
                  <FlaskConical className="h-8 w-8 text-lab" />
                )}
              </div>
              <CardTitle className="text-2xl font-bold tracking-tight">
                Create your account
              </CardTitle>
              <CardDescription className="text-sm mt-1.5">
                Register as {isDoctorRole ? "a Doctor" : "a Laboratory"} to get
                started
              </CardDescription>

              {/* Role switcher pills */}
              <div className="flex items-center gap-2 mt-4 p-1 rounded-xl bg-muted/50 border border-border/40">
                <Link
                  href="/auth/register?role=doctor"
                  className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-all ${
                    isDoctorRole
                      ? "bg-background text-doctor shadow-sm border border-doctor/10"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Stethoscope className="h-3.5 w-3.5" />
                  Doctor
                </Link>
                <Link
                  href="/auth/register?role=lab"
                  className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-all ${
                    !isDoctorRole
                      ? "bg-background text-lab shadow-sm border border-lab/10"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <FlaskConical className="h-3.5 w-3.5" />
                  Laboratory
                </Link>
              </div>
            </CardHeader>

            <CardContent className="px-8 pb-7 pt-4">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <input type="hidden" {...register("role")} value={role} />

                {/* Full Name */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="name"
                    className="text-sm font-medium flex items-center gap-1.5"
                  >
                    <User className="h-3.5 w-3.5 text-muted-foreground" />
                    Full Name
                  </label>
                  <Input
                    id="name"
                    placeholder={
                      isDoctorRole ? "Dr. John Doe" : "Lab Administrator"
                    }
                    {...register("name")}
                    className={`h-11 transition-shadow focus-visible:shadow-md ${
                      errors.name
                        ? "border-destructive focus-visible:ring-destructive"
                        : `focus-visible:border-${accent}/40`
                    }`}
                  />
                  {errors.name && (
                    <p className="text-xs text-destructive font-medium">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                {/* Email */}
                <div className="space-y-1.5">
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
                    placeholder={
                      isDoctorRole ? "doctor@example.com" : "lab@example.com"
                    }
                    {...register("email")}
                    className={`h-11 transition-shadow focus-visible:shadow-md ${
                      errors.email
                        ? "border-destructive focus-visible:ring-destructive"
                        : `focus-visible:border-${accent}/40`
                    }`}
                  />
                  {errors.email && (
                    <p className="text-xs text-destructive font-medium">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                {/* Password */}
                <div className="space-y-1.5">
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
                          : `focus-visible:border-${accent}/40`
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
                  {errors.password ? (
                    <p className="text-xs text-destructive font-medium">
                      {errors.password.message}
                    </p>
                  ) : (
                    <p className="text-[11px] text-muted-foreground/60">
                      Must be at least 8 characters
                    </p>
                  )}
                </div>

                {/* Phone */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="phone"
                    className="text-sm font-medium flex items-center gap-1.5"
                  >
                    <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                    Phone
                    <span className="text-xs text-muted-foreground/60 font-normal">
                      (Optional)
                    </span>
                  </label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+1 234 567 8900"
                    {...register("phone")}
                    className="h-11 transition-shadow focus-visible:shadow-md"
                  />
                </div>

                {/* Divider */}
                <div className="relative pt-1">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-border/50" />
                  </div>
                  <div className="relative flex justify-center text-xs">
                    <span className="bg-card px-3 text-muted-foreground/60">
                      {isDoctorRole
                        ? "Professional Details"
                        : "Laboratory Details"}
                    </span>
                  </div>
                </div>

                {/* Role-specific field */}
                {isDoctorRole ? (
                  <div className="space-y-1.5">
                    <label
                      htmlFor="specialization"
                      className="text-sm font-medium flex items-center gap-1.5"
                    >
                      <Briefcase className="h-3.5 w-3.5 text-muted-foreground" />
                      Specialization
                    </label>
                    <Input
                      id="specialization"
                      placeholder="Cardiology, Neurology, etc."
                      {...register("specialization")}
                      className={`h-11 transition-shadow focus-visible:shadow-md ${
                        errors.specialization
                          ? "border-destructive focus-visible:ring-destructive"
                          : "focus-visible:border-doctor/40"
                      }`}
                    />
                    {errors.specialization && (
                      <p className="text-xs text-destructive font-medium">
                        {errors.specialization.message}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <label
                      htmlFor="labName"
                      className="text-sm font-medium flex items-center gap-1.5"
                    >
                      <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
                      Laboratory Name
                    </label>
                    <Input
                      id="labName"
                      placeholder="City Medical Lab"
                      {...register("labName")}
                      className={`h-11 transition-shadow focus-visible:shadow-md ${
                        errors.labName
                          ? "border-destructive focus-visible:ring-destructive"
                          : "focus-visible:border-lab/40"
                      }`}
                    />
                    {errors.labName && (
                      <p className="text-xs text-destructive font-medium">
                        {errors.labName.message}
                      </p>
                    )}
                  </div>
                )}

                {/* Submit */}
                <Button
                  type="submit"
                  className={`w-full h-11 text-sm font-semibold transition-all ${
                    isDoctorRole
                      ? "bg-doctor hover:bg-doctor/90 shadow-md shadow-doctor/15 hover:shadow-lg hover:shadow-doctor/20"
                      : "bg-lab hover:bg-lab/90 shadow-md shadow-lab/15 hover:shadow-lg hover:shadow-lab/20"
                  }`}
                  disabled={mutation.isPending}
                >
                  {mutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating account...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="mr-2 h-4 w-4" />
                      Create Account
                    </>
                  )}
                </Button>

                {/* Divider */}
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-border/60" />
                  </div>
                  <div className="relative flex justify-center text-xs">
                    <span className="bg-card px-3 text-muted-foreground">
                      Already registered?
                    </span>
                  </div>
                </div>

                {/* Sign in link */}
                <Button
                  variant="outline"
                  className="w-full h-10 text-sm border-border/60 hover:border-primary/30 hover:text-primary hover:bg-primary/5 transition-all"
                  asChild
                >
                  <Link href="/auth/signin">Sign in to your account</Link>
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Footer trust badges */}
          <div className="flex items-center justify-center gap-6 pt-1">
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
