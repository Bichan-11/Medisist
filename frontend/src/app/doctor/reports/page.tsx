"use client";

import { DoctorLayout } from "@/components/layouts/DoctorLayout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useQuery } from "@tanstack/react-query";
import { labService } from "@/services/lab.service";
import type { PendingLabRecord, PendingLabRequest } from "@/types";
import {
  FileText,
  Search,
  Loader2,
  FlaskConical,
  Clock,
  CheckCircle2,
  AlertCircle,
  X,
  Stethoscope,
  Activity,
  ClipboardList,
  User,
  Phone,
  Beaker,
  TrendingUp,
  ArrowRight,
  ArrowLeft,
  ChevronRight,
  CalendarDays,
  Filter,
} from "lucide-react";
import Link from "next/link";
import { useState, useMemo } from "react";
import { format } from "date-fns";

// ── Helpers ────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<
  string,
  { label: string; color: string; icon: React.ElementType }
> = {
  PENDING: {
    label: "Pending",
    color: "text-status-pending bg-status-pending/10 border-status-pending/30",
    icon: Clock,
  },
  TEST_REQUESTED: {
    label: "Test Requested",
    color: "text-status-pending bg-status-pending/10 border-status-pending/30",
    icon: Clock,
  },
  IN_PROGRESS: {
    label: "In Progress",
    color:
      "text-status-progress bg-status-progress/10 border-status-progress/30",
    icon: Activity,
  },
  COMPLETED: {
    label: "Completed",
    color:
      "text-status-completed bg-status-completed/10 border-status-completed/30",
    icon: CheckCircle2,
  },
  REPORT_READY: {
    label: "Report Ready",
    color:
      "text-status-completed bg-status-completed/10 border-status-completed/30",
    icon: CheckCircle2,
  },
};

function getStatusConfig(status: string) {
  return (
    STATUS_CONFIG[status?.toUpperCase()] ?? {
      label: status?.replace(/_/g, " ") ?? "Unknown",
      color: "text-muted-foreground bg-muted border-border",
      icon: AlertCircle,
    }
  );
}

function StatusBadge({ status }: { status: string }) {
  const cfg = getStatusConfig(status);
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${cfg.color}`}
    >
      <Icon className="h-3 w-3" />
      {cfg.label}
    </span>
  );
}

function extractRecords(apiData: any): PendingLabRecord[] {
  if (!apiData) return [];
  if (Array.isArray(apiData)) return apiData;
  if (Array.isArray(apiData.data)) return apiData.data;
  if (apiData.data && Array.isArray(apiData.data.data))
    return apiData.data.data;
  if (Array.isArray(apiData.records)) return apiData.records;
  if (Array.isArray(apiData.labRecords)) return apiData.labRecords;
  if (Array.isArray(apiData.pendingRecords)) return apiData.pendingRecords;
  return [];
}

// ── Component ──────────────────────────────────────────────────────

export default function DoctorReportsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const statusOptions = [
    { value: "ALL", label: "All Reports", icon: ClipboardList },
    { value: "PENDING", label: "Pending", icon: Clock },
    { value: "COMPLETED", label: "Completed", icon: CheckCircle2 },
  ];

  const {
    data: apiData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["doctor-lab-reports", statusFilter],
    queryFn: () =>
      statusFilter === "ALL"
        ? labService.getAllTests()
        : labService.getPending(statusFilter),
  });

  const allRecords = useMemo(() => extractRecords(apiData), [apiData]);

  // Client-side search filter
  const filteredRecords = useMemo(() => {
    if (!search.trim()) return allRecords;
    const q = search.toLowerCase();
    return allRecords.filter(
      (r) =>
        r.patient?.name?.toLowerCase().includes(q) ||
        r.doctor?.name?.toLowerCase().includes(q) ||
        r.patient?.phone?.toLowerCase().includes(q) ||
        r.labRequests?.some((lr) => lr.testName?.toLowerCase().includes(q)),
    );
  }, [allRecords, search]);

  // Aggregate stats
  const stats = useMemo(() => {
    const allLabs = allRecords.flatMap((r) => r.labRequests ?? []);
    return {
      totalRecords: allRecords.length,
      totalTests: allLabs.length,
      pendingTests: allLabs.filter(
        (lr) => lr.status === "PENDING" || lr.status === "TEST_REQUESTED",
      ).length,
      completedTests: allLabs.filter(
        (lr) => lr.status === "COMPLETED" || lr.status === "REPORT_READY",
      ).length,
      inProgressTests: allLabs.filter((lr) => lr.status === "IN_PROGRESS")
        .length,
      filledParams: allLabs.reduce(
        (sum, lr) =>
          sum +
          (lr.results?.filter(
            (r) => r.value != null && String(r.value).trim() !== "",
          ).length ?? 0),
        0,
      ),
      totalParams: allLabs.reduce(
        (sum, lr) => sum + (lr.results?.length ?? 0),
        0,
      ),
    };
  }, [allRecords]);

  const totalCount = allRecords.length;
  const todayFormatted = format(new Date(), "EEEE, MMMM d, yyyy");

  const statCards = [
    {
      label: "Total Records",
      value: stats.totalRecords,
      subtitle: "Patient lab records",
      icon: ClipboardList,
      iconColor: "text-doctor",
      iconBg: "bg-doctor/10",
      borderColor: "border-doctor/10 hover:border-doctor/30",
      ringColor: "ring-doctor/5",
    },
    {
      label: "Lab Tests",
      value: stats.totalTests,
      subtitle: "Across all records",
      icon: FlaskConical,
      iconColor: "text-lab",
      iconBg: "bg-lab/10",
      borderColor: "border-lab/10 hover:border-lab/30",
      ringColor: "ring-lab/5",
    },
    {
      label: "Pending",
      value: stats.pendingTests,
      subtitle: "Awaiting results",
      icon: Clock,
      iconColor: "text-status-pending",
      iconBg: "bg-status-pending/10",
      borderColor: "border-status-pending/10 hover:border-status-pending/30",
      ringColor: "ring-status-pending/5",
    },
    {
      label: "Completed",
      value: stats.completedTests,
      subtitle: "Reports ready",
      icon: CheckCircle2,
      iconColor: "text-status-completed",
      iconBg: "bg-status-completed/10",
      borderColor:
        "border-status-completed/10 hover:border-status-completed/30",
      ringColor: "ring-status-completed/5",
    },
  ];

  return (
    <DoctorLayout>
      <div className="space-y-8">
        {/* ── Breadcrumb ───────────────────────────────────────── */}
        <nav className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Link
            href="/doctor/dashboard"
            className="hover:text-foreground transition-colors"
          >
            Dashboard
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-foreground font-medium">Lab Reports</span>
        </nav>

        {/* ── Hero Header ──────────────────────────────────────── */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-doctor/5 via-doctor/[0.02] to-transparent border border-doctor/10 p-6 sm:p-8">
          {/* Decorative background pattern */}
          <div className="absolute inset-0 opacity-[0.03]">
            <div className="absolute -right-12 -top-12 h-64 w-64 rounded-full bg-doctor" />
            <div className="absolute -left-8 -bottom-8 h-48 w-48 rounded-full bg-lab" />
          </div>

          <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="hidden sm:flex h-14 w-14 shrink-0 rounded-2xl bg-gradient-to-br from-doctor to-doctor/80 items-center justify-center shadow-lg shadow-doctor/20">
                <FileText className="h-7 w-7 text-doctor-foreground" />
              </div>
              <div className="space-y-1.5">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  Lab Reports
                </h1>
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <CalendarDays className="h-3.5 w-3.5" />
                  {todayFormatted}
                </p>
                <p className="text-sm text-muted-foreground/80 max-w-md">
                  {isLoading ? (
                    "Loading your lab reports…"
                  ) : (
                    <>
                      You have{" "}
                      <span className="font-medium text-foreground">
                        {stats.totalRecords}
                      </span>{" "}
                      record{stats.totalRecords !== 1 ? "s" : ""} with{" "}
                      <span className="font-medium text-status-pending">
                        {stats.pendingTests}
                      </span>{" "}
                      pending and{" "}
                      <span className="font-medium text-status-completed">
                        {stats.completedTests}
                      </span>{" "}
                      completed test
                      {stats.completedTests !== 1 ? "s" : ""}.
                    </>
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Button
                variant="outline"
                className="border-doctor/20 text-doctor hover:bg-doctor/5 hover:text-doctor"
                asChild
              >
                <Link href="/doctor/patients">
                  <User className="h-4 w-4 mr-2" />
                  Patients
                </Link>
              </Button>
              <Button
                className="bg-doctor hover:bg-doctor/90 shadow-md shadow-doctor/20"
                asChild
              >
                <Link href="/doctor/dashboard">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Dashboard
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
              <div
                className={`absolute inset-0 ${stat.iconBg} opacity-0 group-hover:opacity-30 transition-opacity duration-500`}
              />
              <CardContent className="relative pt-4 pb-3 px-4">
                <div className="flex items-center justify-between mb-2">
                  <div
                    className={`h-10 w-10 rounded-xl ${stat.iconBg} flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:shadow-sm`}
                  >
                    <stat.icon
                      className={`h-5 w-5 ${stat.iconColor} transition-transform`}
                    />
                  </div>
                  {!isLoading && (
                    <TrendingUp className="h-3.5 w-3.5 text-muted-foreground/40" />
                  )}
                </div>
                <div className="space-y-0.5">
                  <p className="text-2xl font-bold tracking-tight tabular-nums">
                    {isLoading ? (
                      <span className="flex items-center h-8">
                        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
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

        {/* ── Search & Filters Card ───────────────────────────── */}
        <Card className="border-2 border-dashed border-doctor/15 bg-gradient-to-r from-doctor/[0.02] to-transparent shadow-sm">
          <CardContent className="py-5 px-6">
            <div className="flex flex-col gap-4">
              {/* Search row */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="flex items-center gap-2.5 shrink-0">
                  <div className="h-9 w-9 rounded-xl bg-doctor/10 flex items-center justify-center">
                    <Search className="h-4 w-4 text-doctor" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Search Reports</p>
                    <p className="text-xs text-muted-foreground">
                      Filter by patient, doctor, or test
                    </p>
                  </div>
                </div>

                <div className="flex-1 flex items-center gap-2.5 w-full">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                    <Input
                      placeholder="Search by patient, doctor, or test name…"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="pl-9 pr-9 h-10 bg-background/80 backdrop-blur-sm transition-shadow focus-visible:shadow-md focus-visible:border-doctor/40"
                    />
                    {search && (
                      <button
                        type="button"
                        onClick={() => setSearch("")}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Filter tabs */}
              <div className="flex items-center gap-2 flex-wrap">
                <div className="flex items-center gap-1.5 mr-2">
                  <Filter className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="text-xs font-medium text-muted-foreground">
                    Status:
                  </span>
                </div>
                {statusOptions.map((s) => {
                  const isActive = statusFilter === s.value;
                  return (
                    <Button
                      key={s.value}
                      variant={isActive ? "default" : "outline"}
                      size="sm"
                      onClick={() => setStatusFilter(s.value)}
                      className={`gap-1.5 transition-all ${
                        isActive
                          ? "bg-doctor hover:bg-doctor/90 shadow-sm shadow-doctor/15"
                          : "hover:border-doctor/30 hover:text-doctor"
                      }`}
                    >
                      <s.icon className="h-3.5 w-3.5" />
                      {s.label}
                    </Button>
                  );
                })}
              </div>
            </div>

            {/* Filter feedback */}
            {(search.trim() || statusFilter !== "ALL") && !isLoading && (
              <div className="flex items-center gap-2 mt-4 pt-3 border-t border-border/40">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground bg-muted/60 px-3 py-1.5 rounded-full">
                  <Search className="h-3 w-3" />
                  {filteredRecords.length} result
                  {filteredRecords.length !== 1 ? "s" : ""}
                  {search.trim() ? ` for "${search.trim()}"` : ""}
                </span>
                <button
                  onClick={() => {
                    setSearch("");
                    setStatusFilter("ALL");
                  }}
                  className="text-xs text-doctor hover:underline font-medium"
                >
                  Clear filters
                </button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* ── Records Section Header ──────────────────────────── */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-doctor/10 flex items-center justify-center">
              <FlaskConical className="h-4 w-4 text-doctor" />
            </div>
            <div>
              <h2 className="text-base font-semibold">Lab Records</h2>
              <p className="text-xs text-muted-foreground">
                {isLoading
                  ? "Loading…"
                  : `${filteredRecords.length} record${filteredRecords.length !== 1 ? "s" : ""} shown`}
              </p>
            </div>
          </div>
          {!isLoading && filteredRecords.length > 0 && (
            <div className="hidden sm:flex items-center gap-2">
              <span className="text-xs font-medium text-muted-foreground bg-muted/50 border border-border/40 px-2.5 py-1 rounded-md">
                {stats.filledParams}/{stats.totalParams} parameters filled
              </span>
            </div>
          )}
        </div>

        {/* ── Records ─────────────────────────────────────────── */}
        {isLoading ? (
          <div className="flex items-center justify-center py-24">
            <div className="text-center space-y-3">
              <Loader2 className="h-8 w-8 animate-spin text-doctor mx-auto" />
              <p className="text-sm text-muted-foreground">
                Loading lab reports…
              </p>
            </div>
          </div>
        ) : error ? (
          <Card className="border shadow-sm">
            <CardContent className="py-24">
              <div className="text-center space-y-3">
                <div className="h-16 w-16 rounded-2xl bg-destructive/10 flex items-center justify-center mx-auto">
                  <AlertCircle className="h-8 w-8 text-destructive" />
                </div>
                <p className="font-semibold text-foreground/80">
                  Failed to load lab reports
                </p>
                <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                  Please check your connection and try again.
                </p>
              </div>
            </CardContent>
          </Card>
        ) : filteredRecords.length === 0 ? (
          <Card className="border shadow-sm">
            <CardContent className="py-24">
              <div className="text-center space-y-3">
                <div className="h-16 w-16 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto">
                  <FileText className="h-8 w-8 text-muted-foreground/40" />
                </div>
                <p className="font-semibold text-foreground/80">
                  {search || statusFilter !== "ALL"
                    ? "No matching records"
                    : "No lab reports yet"}
                </p>
                <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                  {search || statusFilter !== "ALL"
                    ? "Try adjusting your search or filter."
                    : "Lab reports from test requests will appear here."}
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-5">
            {filteredRecords.map((record, recIndex) => {
              const p = record.patient;
              const initials = (p?.name ?? "?")
                .split(" ")
                .map((n: string) => n[0])
                .join("")
                .substring(0, 2)
                .toUpperCase();

              const recordPending = (record.labRequests ?? []).filter(
                (lr) =>
                  lr.status === "PENDING" || lr.status === "TEST_REQUESTED",
              ).length;
              const recordCompleted = (record.labRequests ?? []).filter(
                (lr) =>
                  lr.status === "COMPLETED" || lr.status === "REPORT_READY",
              ).length;

              return (
                <Card
                  key={record._id}
                  className="overflow-hidden border shadow-sm hover:shadow-md transition-all duration-300"
                >
                  {/* ── Record Header ───────────────────────── */}
                  <CardHeader className="border-b bg-gradient-to-r from-muted/40 to-muted/20 py-4 px-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="h-12 w-12 shrink-0 rounded-2xl bg-gradient-to-br from-doctor/20 to-doctor/5 flex items-center justify-center border border-doctor/10 shadow-sm">
                          <span className="text-sm font-bold text-doctor">
                            {initials}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <CardTitle className="text-sm font-semibold truncate">
                            {p?.name ?? "Unknown Patient"}
                          </CardTitle>
                          <CardDescription className="text-xs mt-0.5 flex items-center gap-2 flex-wrap">
                            {p?.age != null && <span>{p.age} yrs</span>}
                            {p?.gender && (
                              <span>
                                •{" "}
                                {p.gender === "M"
                                  ? "Male"
                                  : p.gender === "F"
                                    ? "Female"
                                    : "Other"}
                              </span>
                            )}
                            {p?.phone && (
                              <span className="inline-flex items-center gap-0.5">
                                • <Phone className="h-2.5 w-2.5" /> {p.phone}
                              </span>
                            )}
                          </CardDescription>
                          {record.doctor?.name && (
                            <p className="text-xs text-muted-foreground/70 mt-1 flex items-center gap-1">
                              <Stethoscope className="h-3 w-3 shrink-0" />
                              Dr. {record.doctor.name}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="shrink-0 flex items-center gap-2">
                        {/* Inline status badges */}
                        <div className="hidden sm:flex items-center gap-1.5">
                          {recordPending > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-status-pending/10 border border-status-pending/15 px-2 py-0.5 text-[11px] font-medium text-status-pending">
                              <Clock className="h-3 w-3" />
                              {recordPending}
                            </span>
                          )}
                          {recordCompleted > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-status-completed/10 border border-status-completed/15 px-2 py-0.5 text-[11px] font-medium text-status-completed">
                              <CheckCircle2 className="h-3 w-3" />
                              {recordCompleted}
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-muted-foreground bg-muted/50 border border-border/40 px-2 py-0.5 rounded-md font-medium">
                          {record.labRequests?.length ?? 0} test
                          {(record.labRequests?.length ?? 0) !== 1 ? "s" : ""}
                        </span>
                        {p?._id && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 hover:text-doctor hover:bg-doctor/5"
                            asChild
                          >
                            <Link href={`/doctor/patients/${p._id}`}>
                              <ChevronRight className="h-4 w-4" />
                            </Link>
                          </Button>
                        )}
                      </div>
                    </div>

                    {/* Diagnosis & Symptoms preview */}
                    {(record.diagnosis || record.symptoms) && (
                      <div className="mt-3 pt-3 border-t border-border/30 grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {record.symptoms && (
                          <div className="space-y-1">
                            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                              Symptoms
                            </p>
                            <p className="text-xs text-foreground/80 line-clamp-1">
                              {record.symptoms}
                            </p>
                          </div>
                        )}
                        {record.diagnosis && (
                          <div className="space-y-1">
                            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                              Diagnosis
                            </p>
                            <p className="text-xs text-foreground/80 line-clamp-1">
                              {record.diagnosis}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </CardHeader>

                  {/* ── Lab Requests ────────────────────────── */}
                  <CardContent className="py-5 px-5">
                    <div className="space-y-3">
                      {record.labRequests?.map((lr) => {
                        const filledCount =
                          lr.results?.filter(
                            (r) =>
                              r.value != null && String(r.value).trim() !== "",
                          ).length ?? 0;
                        const totalParams = lr.results?.length ?? 0;
                        const progressPct =
                          totalParams > 0
                            ? Math.round((filledCount / totalParams) * 100)
                            : 0;

                        return (
                          <div
                            key={lr._id}
                            className="rounded-xl border border-border/40 overflow-hidden shadow-sm"
                          >
                            {/* Test header row */}
                            <div className="flex items-center justify-between px-4 py-3 border-b bg-gradient-to-r from-muted/30 to-muted/10">
                              <div className="flex items-center gap-2.5">
                                <div className="h-8 w-8 rounded-xl bg-lab/10 flex items-center justify-center">
                                  <FlaskConical className="h-4 w-4 text-lab" />
                                </div>
                                <div>
                                  <p className="text-sm font-semibold leading-none">
                                    {lr.testName}
                                  </p>
                                  <div className="flex items-center gap-2 mt-1">
                                    <p className="text-[10px] text-muted-foreground">
                                      {filledCount}/{totalParams} parameters
                                    </p>
                                    {lr.isRequired && (
                                      <span className="text-[10px] font-bold text-doctor bg-doctor/5 border border-doctor/10 px-1.5 py-0.5 rounded">
                                        Required
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-2.5">
                                {/* Mini progress indicator */}
                                {totalParams > 0 && (
                                  <div className="hidden sm:flex items-center gap-1.5">
                                    <div className="w-16 h-1.5 rounded-full bg-muted/50 overflow-hidden">
                                      <div
                                        className="h-full rounded-full bg-status-completed/60 transition-all duration-500"
                                        style={{ width: `${progressPct}%` }}
                                      />
                                    </div>
                                    <span className="text-[10px] tabular-nums text-muted-foreground font-medium">
                                      {progressPct}%
                                    </span>
                                  </div>
                                )}
                                <StatusBadge status={lr.status} />
                              </div>
                            </div>

                            {/* Parameters grid */}
                            {lr.results && lr.results.length > 0 && (
                              <div className="px-4 py-3">
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                                  {lr.results.map((r, rIdx) => {
                                    const hasValue =
                                      r.value != null &&
                                      String(r.value).trim() !== "";
                                    return (
                                      <div
                                        key={r._id}
                                        className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-colors ${
                                          hasValue
                                            ? "bg-status-completed/5 border border-status-completed/20 hover:bg-status-completed/10"
                                            : "bg-muted/20 border border-border/30 hover:bg-muted/30"
                                        }`}
                                      >
                                        <div className="min-w-0">
                                          <p className="text-xs font-medium text-foreground/80 truncate">
                                            {r.label}
                                            {r.required && (
                                              <span className="text-destructive ml-0.5">
                                                *
                                              </span>
                                            )}
                                          </p>
                                          {r.unit && (
                                            <p className="text-[10px] text-muted-foreground">
                                              {r.unit}
                                            </p>
                                          )}
                                        </div>
                                        <div className="shrink-0 ml-3">
                                          {hasValue ? (
                                            <span className="text-sm font-bold text-status-completed bg-status-completed/10 px-2 py-0.5 rounded-md">
                                              {String(r.value)}
                                            </span>
                                          ) : (
                                            <span className="text-xs text-muted-foreground/40 italic">
                                              Awaiting
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* ── Footer Navigation ──────────────────────────────── */}
        <div className="flex items-center justify-between border-t pt-6 pb-2">
          <Button
            variant="ghost"
            className="text-muted-foreground hover:text-foreground"
            asChild
          >
            <Link href="/doctor/dashboard">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Dashboard
            </Link>
          </Button>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>
              {stats.totalRecords} record
              {stats.totalRecords !== 1 ? "s" : ""}
            </span>
            <span className="text-border">•</span>
            <span>
              {stats.totalTests} test{stats.totalTests !== 1 ? "s" : ""}
            </span>
            <span className="text-border">•</span>
            <span>
              {stats.filledParams}/{stats.totalParams} params filled
            </span>
          </div>
          <Button
            variant="ghost"
            className="text-muted-foreground hover:text-foreground"
            asChild
          >
            <Link href="/doctor/patients">
              Patients
              <ArrowRight className="h-4 w-4 ml-2" />
            </Link>
          </Button>
        </div>
      </div>
    </DoctorLayout>
  );
}
