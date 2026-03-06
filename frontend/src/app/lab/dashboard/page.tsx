"use client";

import { LabLayout } from "@/components/layouts/LabLayout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  FlaskConical,
  Clock,
  CheckCircle2,
  Loader2,
  ArrowRight,
  Activity,
  TrendingUp,
  Stethoscope,
  ClipboardList,
  CalendarDays,
  HeartPulse,
  FileText,
  Plus,
  Phone,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { labService } from "@/services/lab.service";
import { useAuthStore } from "@/store/auth.store";
import type { PendingLabRecord } from "@/types";
import { useMemo } from "react";
import { format } from "date-fns";

export default function LabDashboard() {
  const { user } = useAuthStore();

  const { data: apiData, isLoading } = useQuery({
    queryKey: ["lab-pending"],
    queryFn: () => labService.getPending("PENDING"),
  });

  // Robustly extract the PendingLabRecord[] from whatever shape the API returns
  const allRecords: PendingLabRecord[] = useMemo(() => {
    if (!apiData) return [];
    if (Array.isArray(apiData)) return apiData;
    if (Array.isArray(apiData.data)) return apiData.data;
    if (apiData.data && Array.isArray(apiData.data.data))
      return apiData.data.data;
    if (Array.isArray(apiData.records)) return apiData.records;
    if (Array.isArray(apiData.labRecords)) return apiData.labRecords;
    if (Array.isArray(apiData.pendingRecords)) return apiData.pendingRecords;
    return [];
  }, [apiData]);

  // Flatten all labRequests across all records for stats
  const allLabRequests = useMemo(
    () => allRecords.flatMap((r) => r.labRequests),
    [allRecords],
  );

  const stats = {
    totalRecords: allRecords.length,
    totalTests: allLabRequests.length,
    pendingTests: allLabRequests.filter((t) => t.status === "PENDING").length,
    inProgress: allLabRequests.filter((t) => t.status === "IN_PROGRESS").length,
    completed: allLabRequests.filter(
      (t) => t.status === "COMPLETED" || t.status === "REPORT_READY",
    ).length,
  };

  // Recent records (up to 5)
  const recentRecords = allRecords.slice(0, 5);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  const todayFormatted = format(new Date(), "EEEE, MMMM d, yyyy");

  const statCards = [
    {
      label: "Pending Cases",
      value: stats.totalRecords,
      subtitle: "Awaiting processing",
      icon: ClipboardList,
      iconColor: "text-lab",
      iconBg: "bg-lab/10",
      borderColor: "border-lab/10 hover:border-lab/30",
      ringColor: "ring-lab/5",
    },
    {
      label: "Pending Tests",
      value: stats.pendingTests,
      subtitle: "Not yet started",
      icon: Clock,
      iconColor: "text-status-pending",
      iconBg: "bg-status-pending/10",
      borderColor: "border-status-pending/10 hover:border-status-pending/30",
      ringColor: "ring-status-pending/5",
    },
    {
      label: "In Progress",
      value: stats.inProgress,
      subtitle: "Currently processing",
      icon: Activity,
      iconColor: "text-status-progress",
      iconBg: "bg-status-progress/10",
      borderColor: "border-status-progress/10 hover:border-status-progress/30",
      ringColor: "ring-status-progress/5",
    },
    {
      label: "Completed",
      value: stats.completed,
      subtitle: "Reports submitted",
      icon: CheckCircle2,
      iconColor: "text-status-completed",
      iconBg: "bg-status-completed/10",
      borderColor:
        "border-status-completed/10 hover:border-status-completed/30",
      ringColor: "ring-status-completed/5",
    },
  ];

  return (
    <LabLayout>
      <div className="space-y-8">
        {/* ── Hero Header ──────────────────────────────────────── */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-lab/5 via-lab/[0.02] to-transparent border border-lab/10 p-6 sm:p-8">
          {/* Decorative background pattern */}
          <div className="absolute inset-0 opacity-[0.03]">
            <div className="absolute -right-12 -top-12 h-64 w-64 rounded-full bg-lab" />
            <div className="absolute -left-8 -bottom-8 h-48 w-48 rounded-full bg-primary" />
          </div>

          <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="hidden sm:flex h-14 w-14 shrink-0 rounded-2xl bg-gradient-to-br from-lab to-lab/80 items-center justify-center shadow-lg shadow-lab/20">
                <FlaskConical className="h-7 w-7 text-lab-foreground" />
              </div>
              <div className="space-y-1.5">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  {getGreeting()},{" "}
                  <span className="text-lab">
                    {(user as any)?.labName || user?.name || "Lab"}
                  </span>
                </h1>
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <CalendarDays className="h-3.5 w-3.5" />
                  {todayFormatted}
                </p>
                <p className="text-sm text-muted-foreground/80 max-w-md">
                  Here&apos;s an overview of your lab work. You have{" "}
                  <span className="font-medium text-foreground">
                    {stats.pendingTests}
                  </span>{" "}
                  pending tests and{" "}
                  <span className="font-medium text-foreground">
                    {stats.inProgress}
                  </span>{" "}
                  in progress.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Button
                className="bg-lab hover:bg-lab/90 shadow-md shadow-lab/20"
                asChild
              >
                <Link href="/lab/test-queue">
                  <ClipboardList className="h-4 w-4 mr-2" />
                  Test Queue
                </Link>
              </Button>
            </div>
          </div>
        </div>

        {/* ── Stats Grid ───────────────────────────────────────── */}
        <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
          {statCards.map((stat) => (
            <Card
              key={stat.label}
              className={`group relative overflow-hidden border ${stat.borderColor} transition-all duration-300 hover:shadow-lg hover:ring-4 ${stat.ringColor} hover:-translate-y-0.5`}
            >
              {/* Subtle gradient overlay */}
              <div
                className={`absolute inset-0 ${stat.iconBg} opacity-0 group-hover:opacity-30 transition-opacity duration-500`}
              />
              <CardContent className="relative pt-5 pb-4 px-5">
                <div className="flex items-start justify-between mb-4">
                  <div
                    className={`h-11 w-11 rounded-xl ${stat.iconBg} flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:shadow-sm`}
                  >
                    <stat.icon
                      className={`h-5 w-5 ${stat.iconColor} transition-transform`}
                    />
                  </div>
                  {!isLoading && (
                    <div className="flex items-center gap-1 text-xs text-muted-foreground/50">
                      <TrendingUp className="h-3.5 w-3.5" />
                    </div>
                  )}
                </div>
                <div className="space-y-1">
                  <p className="text-3xl font-bold tracking-tight tabular-nums">
                    {isLoading ? (
                      <span className="flex items-center h-9">
                        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                      </span>
                    ) : (
                      stat.value
                    )}
                  </p>
                  <p className="text-sm font-semibold text-foreground/80">
                    {stat.label}
                  </p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {stat.subtitle}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* ── Recent Pending Cases ─────────────────────────────── */}
        <Card className="overflow-hidden border shadow-sm">
          <CardHeader className="border-b bg-gradient-to-r from-muted/40 to-muted/20 py-4 px-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-lab/10 flex items-center justify-center">
                  <ClipboardList className="h-4 w-4 text-lab" />
                </div>
                <div>
                  <CardTitle className="text-base">
                    Recent Pending Cases
                  </CardTitle>
                  <CardDescription className="text-xs mt-0.5">
                    Latest lab requests from doctors
                  </CardDescription>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="text-lab hover:text-lab hover:bg-lab/5 gap-1"
                asChild
              >
                <Link href="/lab/test-queue">
                  View All
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <div className="text-center space-y-3">
                  <Loader2 className="h-7 w-7 animate-spin text-lab mx-auto" />
                  <p className="text-sm text-muted-foreground">
                    Loading pending cases…
                  </p>
                </div>
              </div>
            ) : recentRecords.length === 0 ? (
              <div className="text-center py-20 px-4">
                <div className="h-16 w-16 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-4">
                  <FlaskConical className="h-8 w-8 text-muted-foreground/40" />
                </div>
                <p className="font-semibold text-foreground/80 mb-1">
                  No pending cases
                </p>
                <p className="text-sm text-muted-foreground mb-5 max-w-sm mx-auto">
                  New lab requests from doctors will appear here.
                </p>
              </div>
            ) : (
              <div className="divide-y">
                {recentRecords.map((record, index) => {
                  const p = record.patient;
                  const testCount = record.labRequests.length;
                  const testNames = record.labRequests
                    .map((lr) => lr.testName)
                    .join(", ");
                  const initials = p.name
                    .split(" ")
                    .map((n: string) => n[0])
                    .join("")
                    .substring(0, 2)
                    .toUpperCase();
                  const rowBg =
                    index % 2 === 0 ? "bg-transparent" : "bg-muted/20";

                  return (
                    <Link
                      key={record._id}
                      href={`/lab/test-queue/${record._id}`}
                      className={`flex items-center justify-between px-5 py-4 ${rowBg} hover:bg-lab/[0.03] transition-all duration-200 group cursor-pointer`}
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="h-11 w-11 shrink-0 rounded-full bg-gradient-to-br from-lab/25 to-lab/5 flex items-center justify-center border border-lab/10 shadow-sm transition-shadow group-hover:shadow-md group-hover:shadow-lab/10">
                          <span className="text-sm font-bold text-lab">
                            {initials}
                          </span>
                        </div>
                        <div className="space-y-1 min-w-0">
                          <p className="font-semibold text-sm leading-none truncate">
                            {p.name}
                          </p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground flex-wrap">
                            <span>
                              {p.age} yrs •{" "}
                              {p.gender === "M"
                                ? "Male"
                                : p.gender === "F"
                                  ? "Female"
                                  : "Other"}
                            </span>
                            {p.phone && (
                              <>
                                <span className="text-border">|</span>
                                <span className="flex items-center gap-1">
                                  <Phone className="h-3 w-3" />
                                  {p.phone}
                                </span>
                              </>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground/70 flex items-center gap-1.5">
                            <Stethoscope className="h-3 w-3 shrink-0" />
                            <span className="truncate">
                              {record.doctor.name} • {testCount} test
                              {testCount !== 1 ? "s" : ""}: {testNames}
                            </span>
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0 ml-4">
                        <div className="hidden sm:flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 rounded-md bg-status-pending/10 border border-status-pending/15 px-2 py-0.5 text-[11px] font-medium text-status-pending">
                            <Clock className="h-3 w-3" />
                            PENDING
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-md bg-lab/5 border border-lab/10 px-2 py-0.5 text-[11px] font-medium text-lab">
                            <FlaskConical className="h-3 w-3" />
                            {testCount}
                          </span>
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground/30 group-hover:text-lab group-hover:translate-x-0.5 transition-all" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}

            {/* Footer */}
            {!isLoading && recentRecords.length > 0 && (
              <div className="border-t bg-muted/10 px-5 py-3">
                <Link
                  href="/lab/test-queue"
                  className="flex items-center justify-center gap-2 text-xs font-medium text-lab hover:text-lab/80 transition-colors"
                >
                  View all {stats.totalRecords} pending cases
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* ── Quick Actions Footer ─────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link href="/lab/test-queue" className="group">
            <Card className="border border-border/60 hover:border-lab/30 hover:shadow-md transition-all duration-300 hover:-translate-y-0.5">
              <CardContent className="flex items-center gap-4 py-4 px-5">
                <div className="h-10 w-10 rounded-xl bg-lab/10 flex items-center justify-center group-hover:bg-lab/15 transition-colors">
                  <ClipboardList className="h-5 w-5 text-lab" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold">Test Queue</p>
                  <p className="text-xs text-muted-foreground">
                    View & process all pending test requests
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground/30 group-hover:text-lab group-hover:translate-x-0.5 transition-all" />
              </CardContent>
            </Card>
          </Link>

          <Link href="/lab/test-queue" className="group">
            <Card className="border border-border/60 hover:border-status-completed/30 hover:shadow-md transition-all duration-300 hover:-translate-y-0.5">
              <CardContent className="flex items-center gap-4 py-4 px-5">
                <div className="h-10 w-10 rounded-xl bg-status-completed/10 flex items-center justify-center group-hover:bg-status-completed/15 transition-colors">
                  <CheckCircle2 className="h-5 w-5 text-status-completed" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold">Completed Reports</p>
                  <p className="text-xs text-muted-foreground">
                    Review submitted lab results
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground/30 group-hover:text-status-completed group-hover:translate-x-0.5 transition-all" />
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>
    </LabLayout>
  );
}
