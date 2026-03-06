"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Stethoscope,
  FlaskConical,
  ArrowRight,
  Activity,
  Shield,
  Zap,
  CheckCircle2,
  Users,
  FileText,
  Clock,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth.store";
import { useEffect, useState } from "react";
import Image from "next/image";

export default function LandingPage() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isAuthenticated && user) {
      router.push(
        user.role === "DOCTOR" ? "/doctor/dashboard" : "/lab/dashboard",
      );
    }
  }, [isAuthenticated, user, router]);

  return (
    <div className="min-h-screen bg-background overflow-hidden">
      {/* ── Navbar ──────────────────────────────────────────────── */}
      <header className="border-b bg-background/60 backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2.5 font-bold text-xl"
          >
            <div className="h-16 w-16 rounded-lg overflow-hidden flex items-center flex-shrink-0">
                <Image
                  src="/assets/2.png"
                  alt="Medissist"
                  width={140}
                  height={58}
                  className="h-12 w-auto"
                />
              </div>
            <span className="tracking-tight">Medissist</span>
          </Link>
          <nav className="flex items-center gap-2">
            <Button
              variant="ghost"
              className="text-muted-foreground hover:text-foreground"
              asChild
            >
              <Link href="/auth/signin">Sign In</Link>
            </Button>
            <Button
              className="bg-primary hover:bg-primary/90 shadow-md shadow-primary/20"
              asChild
            >
              <Link href="/auth/register">
                Get Started
                <ArrowRight className="h-4 w-4 ml-1" />
              </Link>
            </Button>
          </nav>
        </div>
      </header>

      {/* ── Hero ───────────────────────────────────────────────── */}
      <section className="relative">
        {/* Decorative background elements */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/8 rounded-full blur-3xl" />
          <div className="absolute top-20 right-1/4 w-80 h-80 bg-doctor/6 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-64 bg-lab/5 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 md:pt-24 md:pb-28">
          <div
            className={`text-center space-y-8 max-w-4xl mx-auto transition-all duration-700 ${mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border bg-background/80 text-sm font-medium text-muted-foreground shadow-sm backdrop-blur-sm">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-status-completed opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-status-completed" />
              </span>
              Trusted by Healthcare Professionals
            </div>

            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-[1.1]">
              Healthcare that{" "}
              <span className="bg-gradient-to-r from-primary via-doctor to-lab bg-clip-text text-transparent">
                works together
              </span>
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Connect doctors and laboratories on a single platform. Streamline
              test requests, accelerate results, and deliver better patient
              outcomes.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
              <Button
                size="lg"
                className="bg-primary hover:bg-primary/90 shadow-lg shadow-primary/25 h-12 px-8 text-base"
                asChild
              >
                <Link href="/auth/register">
                  Start Free Today
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Link>
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="h-12 px-8 text-base"
                asChild
              >
                <Link href="/auth/signin">Sign In to Dashboard</Link>
              </Button>
            </div>

            {/* Trust indicators */}
            <div className="flex items-center justify-center gap-8 pt-6 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-status-completed" />
                Free to start
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-status-completed" />
                No credit card
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-status-completed" />
                HIPAA ready
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats bar ──────────────────────────────────────────── */}
      <section className="border-y bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: "10k+", label: "Patients Managed", icon: Users },
              { value: "50k+", label: "Tests Processed", icon: FlaskConical },
              { value: "99.9%", label: "Uptime", icon: Activity },
              { value: "<2min", label: "Avg. Result Time", icon: Clock },
            ].map((stat) => (
              <div key={stat.label} className="text-center space-y-1">
                <stat.icon className="h-5 w-5 mx-auto text-primary mb-2" />
                <p className="text-2xl md:text-3xl font-bold tracking-tight">
                  {stat.value}
                </p>
                <p className="text-xs md:text-sm text-muted-foreground">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it Works ───────────────────────────────────────── */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
        <div className="text-center mb-16">
          <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">
            How It Works
          </p>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
            From diagnosis to results in 3 steps
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {[
            {
              step: "01",
              icon: Stethoscope,
              title: "Doctor Creates Request",
              desc: "Search patient, record symptoms & diagnosis, and select the lab tests needed.",
              color: "doctor",
            },
            {
              step: "02",
              icon: FlaskConical,
              title: "Lab Processes Tests",
              desc: "Lab receives the request instantly, processes samples, and enters parameter values.",
              color: "lab",
            },
            {
              step: "03",
              icon: FileText,
              title: "Results Delivered",
              desc: "Doctor views structured results with all parameters, updates conclusion & prescription.",
              color: "primary",
            },
          ].map((item, i) => (
            <div key={item.step} className="relative group">
              {i < 2 && (
                <ChevronRight className="hidden md:block absolute -right-5 top-1/2 -translate-y-1/2 h-6 w-6 text-border z-10" />
              )}
              <Card className="h-full border-2 border-transparent hover:border-primary/20 transition-all duration-300 hover:shadow-lg">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-4xl font-black text-muted-foreground/20 leading-none">
                      {item.step}
                    </span>
                    <div
                      className={`h-11 w-11 rounded-xl flex items-center justify-center ${
                        item.color === "doctor"
                          ? "bg-doctor/10"
                          : item.color === "lab"
                            ? "bg-lab/10"
                            : "bg-primary/10"
                      }`}
                    >
                      <item.icon
                        className={`h-5 w-5 ${
                          item.color === "doctor"
                            ? "text-doctor"
                            : item.color === "lab"
                              ? "text-lab"
                              : "text-primary"
                        }`}
                      />
                    </div>
                  </div>
                  <CardTitle className="text-lg">{item.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {item.desc}
                  </p>
                </CardContent>
              </Card>
            </div>
          ))}
        </div>
      </section>

      {/* ── Portal Cards ───────────────────────────────────────── */}
      <section className="bg-muted/20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">
              Choose Your Portal
            </p>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
              Built for every role in healthcare
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* Doctor Card */}
            <Card className="group relative overflow-hidden border-2 border-transparent hover:border-doctor/40 transition-all duration-500 hover:shadow-2xl hover:shadow-doctor/5">
              <div className="absolute inset-0 bg-gradient-to-br from-doctor/[0.03] via-transparent to-transparent" />
              <div className="absolute top-0 right-0 w-40 h-40 bg-doctor/5 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-700" />

              <CardHeader className="relative pb-2">
                <div className="flex items-center gap-4 mb-4">
                  <div className="h-14 w-14 rounded-2xl bg-doctor/10 flex items-center justify-center group-hover:bg-doctor group-hover:shadow-lg group-hover:shadow-doctor/25 transition-all duration-300">
                    <Stethoscope className="h-7 w-7 text-doctor group-hover:text-doctor-foreground transition-colors duration-300" />
                  </div>
                  <div>
                    <CardTitle className="text-xl">Doctor Portal</CardTitle>
                    <CardDescription>
                      Complete patient management
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="relative space-y-5">
                <ul className="space-y-3">
                  {[
                    "Search & register patients by email",
                    "Record symptoms, diagnosis & prescriptions",
                    "Request lab tests with parameter selection",
                    "View structured lab results & update conclusions",
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-sm text-muted-foreground"
                    >
                      <CheckCircle2 className="h-4 w-4 text-doctor mt-0.5 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
                <Button
                  className="w-full bg-doctor hover:bg-doctor/90 shadow-md shadow-doctor/15 h-11"
                  asChild
                >
                  <Link href="/auth/register?role=doctor">
                    Get Started as Doctor
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Link>
                </Button>
              </CardContent>
            </Card>

            {/* Lab Card */}
            <Card className="group relative overflow-hidden border-2 border-transparent hover:border-lab/40 transition-all duration-500 hover:shadow-2xl hover:shadow-lab/5">
              <div className="absolute inset-0 bg-gradient-to-br from-lab/[0.03] via-transparent to-transparent" />
              <div className="absolute top-0 right-0 w-40 h-40 bg-lab/5 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-700" />

              <CardHeader className="relative pb-2">
                <div className="flex items-center gap-4 mb-4">
                  <div className="h-14 w-14 rounded-2xl bg-lab/10 flex items-center justify-center group-hover:bg-lab group-hover:shadow-lg group-hover:shadow-lab/25 transition-all duration-300">
                    <FlaskConical className="h-7 w-7 text-lab group-hover:text-lab-foreground transition-colors duration-300" />
                  </div>
                  <div>
                    <CardTitle className="text-xl">Laboratory Portal</CardTitle>
                    <CardDescription>Efficient test processing</CardDescription>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="relative space-y-5">
                <ul className="space-y-3">
                  {[
                    "View incoming test requests in real-time",
                    "Access patient details & doctor notes",
                    "Enter parameter values with guided forms",
                    "Track test status from pending to completed",
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-sm text-muted-foreground"
                    >
                      <CheckCircle2 className="h-4 w-4 text-lab mt-0.5 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
                <Button
                  className="w-full bg-lab hover:bg-lab/90 shadow-md shadow-lab/15 h-11"
                  asChild
                >
                  <Link href="/auth/register?role=lab">
                    Get Started as Laboratory
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* ── Features grid ──────────────────────────────────────── */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
        <div className="text-center mb-16">
          <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">
            Why Medissist
          </p>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
            Everything you need, nothing you don&apos;t
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {[
            {
              icon: Shield,
              title: "Secure & Private",
              desc: "Role-based access control ensures only authorized users view sensitive patient data.",
            },
            {
              icon: Zap,
              title: "Instant Sync",
              desc: "Test requests and results sync in real-time between doctor and lab dashboards.",
            },
            {
              icon: Activity,
              title: "Smart Workflow",
              desc: "Guided forms with test catalog, parameter selection, and prescription management.",
            },
            {
              icon: Users,
              title: "Patient-Centered",
              desc: "Complete medical history with records, lab results, and prescriptions in one view.",
            },
            {
              icon: FileText,
              title: "Structured Reports",
              desc: "Lab results displayed with parameter tables, units, and status badges.",
            },
            {
              icon: Clock,
              title: "Status Tracking",
              desc: "Track every test from request to completion with clear status indicators.",
            },
          ].map((feature) => (
            <Card
              key={feature.title}
              className="group border hover:border-primary/30 hover:shadow-md transition-all duration-300"
            >
              <CardHeader>
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center mb-3 group-hover:bg-primary/15 transition-colors">
                  <feature.icon className="h-5 w-5 text-primary" />
                </div>
                <CardTitle className="text-base">{feature.title}</CardTitle>
                <CardDescription className="text-sm leading-relaxed">
                  {feature.desc}
                </CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      {/* ── CTA ────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-doctor/10 to-lab/10" />
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/4 w-64 h-64 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-doctor/10 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-24 relative">
          <div className="text-center max-w-2xl mx-auto space-y-6">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
              Ready to modernize your practice?
            </h2>
            <p className="text-lg text-muted-foreground">
              Join healthcare professionals who trust Medissist to manage their
              daily workflow. Set up in under 2 minutes.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
              <Button
                size="lg"
                className="bg-primary hover:bg-primary/90 shadow-lg shadow-primary/25 h-12 px-8 text-base"
                asChild
              >
                <Link href="/auth/register">
                  Create Free Account
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Link>
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="h-12 px-8 text-base bg-background/80"
                asChild
              >
                <Link href="/auth/signin">Sign In</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ─────────────────────────────────────────────── */}
      <footer className="border-t bg-muted/20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 font-bold">
              <div className="h-16 w-16 rounded-lg overflow-hidden flex items-center flex-shrink-0">
                <Image
                  src="/assets/2.png"
                  alt="Medissist"
                  width={120}
                  height={48}
                  className="h-12 w-auto"
                />
              </div>
              <span>Medissist</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2026 Medissist. Built for efficient healthcare management.
            </p>
            <div className="flex gap-6 text-sm text-muted-foreground">
              <Link
                href="/auth/signin"
                className="hover:text-foreground transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/auth/register"
                className="hover:text-foreground transition-colors"
              >
                Register
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
