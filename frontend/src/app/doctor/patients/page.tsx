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
import { patientService } from "@/services/patient.service";
import { PatientWithVisits } from "@/types";
import {
  Users,
  Search,
  Loader2,
  AlertCircle,
  Calendar,
  Phone,
  X,
  ChevronRight,
  Clock,
  CheckCircle2,
  ClipboardList,
  Stethoscope,
  TrendingUp,
  ArrowRight,
  FileText,
} from "lucide-react";
import Link from "next/link";
import { useState, useMemo } from "react";
import { format } from "date-fns";

export default function PatientsPage() {
  const [search, setSearch] = useState("");

  const { data, isLoading, error } = useQuery({
    queryKey: ["patients"],
    queryFn: patientService.getAll,
  });

  // Unfiltered patient list
  const allEntries: PatientWithVisits[] = useMemo(() => {
    const raw = data?.data;
    if (raw && Array.isArray((raw as any).patients)) {
      return (raw as any).patients as PatientWithVisits[];
    }
    if (Array.isArray(raw)) {
      return raw.map((p: any) => ({ patient: p, visits: [] }));
    }
    return [];
  }, [data]);

  // Filtered list
  const entries: PatientWithVisits[] = useMemo(() => {
    if (!search.trim()) return allEntries;
    const q = search.toLowerCase();
    return allEntries.filter(
      (e) =>
        e.patient.name.toLowerCase().includes(q) ||
        e.patient.phone?.toLowerCase().includes(q) ||
        e.patient.email?.toLowerCase().includes(q),
    );
  }, [allEntries, search]);

  // Aggregate stats from all patients
  const stats = useMemo(() => {
    const allLabRequests = allEntries.flatMap((entry) =>
      (entry.visits ?? []).flatMap((v) => v.labRequests ?? []),
    );
    const totalVisits = allEntries.reduce(
      (sum, e) => sum + (e.visits?.length ?? 0),
      0,
    );
    return {
      totalPatients: allEntries.length,
      totalVisits,
      pendingTests: allLabRequests.filter(
        (lr: any) => lr.status === "PENDING" || lr.status === "TEST_REQUESTED",
      ).length,
      reportsReady: allLabRequests.filter(
        (lr: any) => lr.status === "COMPLETED" || lr.status === "REPORT_READY",
      ).length,
    };
  }, [allEntries]);

  const statCards = [
    {
      label: "Total Patients",
      value: stats.totalPatients,
      icon: Users,
      iconColor: "text-doctor",
      iconBg: "bg-doctor/10",
      borderColor: "border-doctor/10 hover:border-doctor/30",
      ringColor: "ring-doctor/5",
    },
    {
      label: "Consultations",
      value: stats.totalVisits,
      icon: ClipboardList,
      iconColor: "text-primary",
      iconBg: "bg-primary/10",
      borderColor: "border-primary/10 hover:border-primary/30",
      ringColor: "ring-primary/5",
    },
    {
      label: "Pending Tests",
      value: stats.pendingTests,
      icon: Clock,
      iconColor: "text-status-pending",
      iconBg: "bg-status-pending/10",
      borderColor: "border-status-pending/10 hover:border-status-pending/30",
      ringColor: "ring-status-pending/5",
    },
    {
      label: "Reports Ready",
      value: stats.reportsReady,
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
        {/* ── Page Header ────────────────────────────────────────── */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-doctor/5 via-doctor/[0.02] to-transparent border border-doctor/10 p-6 sm:p-8">
          {/* Decorative blurs */}
          <div className="absolute inset-0 opacity-[0.03]">
            <div className="absolute -right-12 -top-12 h-64 w-64 rounded-full bg-doctor" />
            <div className="absolute -left-8 -bottom-8 h-48 w-48 rounded-full bg-primary" />
          </div>

          <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="hidden sm:flex h-14 w-14 shrink-0 rounded-2xl bg-gradient-to-br from-doctor to-doctor/80 items-center justify-center shadow-lg shadow-doctor/20">
                <Users className="h-7 w-7 text-doctor-foreground" />
              </div>
              <div className="space-y-1.5">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  Patient Directory
                </h1>
                <p className="text-sm text-muted-foreground/80 max-w-md">
                  {isLoading ? (
                    "Loading your patients…"
                  ) : (
                    <>
                      Managing{" "}
                      <span className="font-medium text-foreground">
                        {stats.totalPatients}
                      </span>{" "}
                      patient{stats.totalPatients !== 1 ? "s" : ""} with{" "}
                      <span className="font-medium text-foreground">
                        {stats.totalVisits}
                      </span>{" "}
                      total consultations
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
                <Link href="/doctor/reports">
                  <FileText className="h-4 w-4 mr-2" />
                  Lab Reports
                </Link>
              </Button>
              <Button
                className="bg-doctor hover:bg-doctor/90 shadow-md shadow-doctor/20"
                asChild
              >
                <Link href="/doctor/dashboard">
                  <Stethoscope className="h-4 w-4 mr-2" />
                  Dashboard
                </Link>
              </Button>
            </div>
          </div>
        </div>

        {/* ── Quick Stats ────────────────────────────────────────── */}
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
                  <p className="text-xs font-semibold text-foreground/70">
                    {stat.label}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* ── Search & Filter Bar ────────────────────────────────── */}
        <Card className="border shadow-sm">
          <CardContent className="py-4 px-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <div className="relative flex-1 w-full max-w-lg">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50 pointer-events-none" />
                <Input
                  placeholder="Search by name, email, or phone…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10 pr-9 h-10 bg-background/80 backdrop-blur-sm transition-shadow focus-visible:shadow-md focus-visible:border-doctor/40"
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

              {/* Search results feedback */}
              {search.trim() && !isLoading && (
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground bg-muted/60 border border-border/50 px-3 py-1.5 rounded-full">
                    <Search className="h-3 w-3" />
                    {entries.length} result
                    {entries.length !== 1 ? "s" : ""} for &ldquo;
                    {search.trim()}&rdquo;
                  </span>
                  <button
                    onClick={() => setSearch("")}
                    className="text-xs font-medium text-doctor hover:text-doctor/80 hover:underline transition-colors"
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* ── Patient List ───────────────────────────────────────── */}
        <Card className="overflow-hidden border shadow-sm">
          <CardHeader className="border-b bg-gradient-to-r from-muted/40 to-muted/20 py-4 px-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-doctor/10 flex items-center justify-center">
                  <Users className="h-4 w-4 text-doctor" />
                </div>
                <div>
                  <CardTitle className="text-base">
                    {search.trim() ? "Search Results" : "All Patients"}
                  </CardTitle>
                  <CardDescription className="text-xs mt-0.5">
                    {entries.length} patient
                    {entries.length !== 1 ? "s" : ""}{" "}
                    {search.trim() ? "matched" : "in your practice"}
                  </CardDescription>
                </div>
              </div>
              {!isLoading && entries.length > 0 && (
                <span className="text-xs font-medium text-muted-foreground bg-muted/50 border border-border/40 px-2.5 py-1 rounded-md">
                  {entries.length} of {stats.totalPatients}
                </span>
              )}
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex items-center justify-center py-24">
                <div className="text-center space-y-3">
                  <Loader2 className="h-7 w-7 animate-spin text-doctor mx-auto" />
                  <p className="text-sm text-muted-foreground">
                    Loading patients…
                  </p>
                </div>
              </div>
            ) : error ? (
              <div className="text-center py-24 px-4">
                <div className="h-16 w-16 rounded-2xl bg-destructive/10 flex items-center justify-center mx-auto mb-4">
                  <AlertCircle className="h-8 w-8 text-destructive" />
                </div>
                <p className="font-semibold text-foreground/80 mb-1">
                  Failed to load patients
                </p>
                <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                  Please check your connection and try again.
                </p>
              </div>
            ) : entries.length === 0 ? (
              <div className="text-center py-24 px-4">
                <div className="h-16 w-16 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-4">
                  <Users className="h-8 w-8 text-muted-foreground/40" />
                </div>
                <p className="font-semibold text-foreground/80 mb-1">
                  {search ? "No matching patients" : "No patients yet"}
                </p>
                <p className="text-sm text-muted-foreground mb-5 max-w-sm mx-auto">
                  {search
                    ? "Try adjusting your search terms or clear the filter."
                    : "Search a patient by email on the dashboard to start a consultation."}
                </p>
                {search ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSearch("")}
                    className="border-doctor/20 text-doctor hover:bg-doctor/5"
                  >
                    <X className="h-3.5 w-3.5 mr-1.5" />
                    Clear Search
                  </Button>
                ) : (
                  <Button
                    className="bg-doctor hover:bg-doctor/90 shadow-sm"
                    size="sm"
                    asChild
                  >
                    <Link href="/doctor/dashboard">
                      <Stethoscope className="h-4 w-4 mr-1.5" />
                      Go to Dashboard
                    </Link>
                  </Button>
                )}
              </div>
            ) : (
              <div className="divide-y">
                {entries.map((entry, index) => {
                  const p = entry.patient;
                  const id = p._id;
                  const latestVisit = entry.visits?.[entry.visits.length - 1];
                  const visitCount = entry.visits?.length ?? 0;
                  const pendingLabs = (entry.visits ?? [])
                    .flatMap((v) => v.labRequests ?? [])
                    .filter(
                      (lr: any) =>
                        lr.status === "PENDING" ||
                        lr.status === "TEST_REQUESTED",
                    ).length;
                  const completedLabs = (entry.visits ?? [])
                    .flatMap((v) => v.labRequests ?? [])
                    .filter(
                      (lr: any) =>
                        lr.status === "COMPLETED" ||
                        lr.status === "REPORT_READY",
                    ).length;
                  const initials = p.name
                    .split(" ")
                    .map((n: string) => n[0])
                    .join("")
                    .substring(0, 2)
                    .toUpperCase();
                  const visitDate =
                    latestVisit &&
                    (latestVisit.createdAt || latestVisit.date) &&
                    !isNaN(
                      new Date(
                        latestVisit.createdAt || latestVisit.date,
                      ).getTime(),
                    )
                      ? format(
                          new Date(latestVisit.createdAt || latestVisit.date),
                          "MMM d, yyyy",
                        )
                      : null;

                  const rowBg =
                    index % 2 === 0 ? "bg-transparent" : "bg-muted/20";

                  return (
                    <Link
                      key={id}
                      href={`/doctor/patients/${id}`}
                      className={`group flex items-center justify-between px-5 py-4 ${rowBg} hover:bg-doctor/[0.03] transition-all duration-200 cursor-pointer`}
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        {/* Avatar */}
                        <div className="h-11 w-11 shrink-0 rounded-full bg-gradient-to-br from-doctor/25 to-doctor/5 flex items-center justify-center border border-doctor/10 shadow-sm transition-shadow group-hover:shadow-md group-hover:shadow-doctor/10">
                          <span className="text-sm font-bold text-doctor">
                            {initials}
                          </span>
                        </div>

                        {/* Patient Info */}
                        <div className="min-w-0 space-y-1">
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
                          {latestVisit && (
                            <div className="flex items-center gap-2 text-xs">
                              <span className="text-muted-foreground/70 truncate max-w-[200px]">
                                {latestVisit.diagnosis || "No diagnosis"}
                              </span>
                              {visitDate && (
                                <>
                                  <span className="text-border">•</span>
                                  <span className="text-muted-foreground/60 flex items-center gap-1">
                                    <Calendar className="h-3 w-3" />
                                    {visitDate}
                                  </span>
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Right side: inline badges + arrow */}
                      <div className="flex items-center gap-3 shrink-0 ml-4">
                        <div className="hidden sm:flex items-center gap-2">
                          {/* Visit count badge */}
                          <span className="inline-flex items-center gap-1 rounded-md bg-doctor/5 border border-doctor/10 px-2 py-0.5 text-[11px] font-medium text-doctor">
                            <ClipboardList className="h-3 w-3" />
                            {visitCount}
                          </span>
                          {/* Pending labs badge */}
                          {pendingLabs > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-status-pending/10 border border-status-pending/15 px-2 py-0.5 text-[11px] font-medium text-status-pending">
                              <Clock className="h-3 w-3" />
                              {pendingLabs}
                            </span>
                          )}
                          {/* Completed labs badge */}
                          {completedLabs > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-status-completed/10 border border-status-completed/15 px-2 py-0.5 text-[11px] font-medium text-status-completed">
                              <CheckCircle2 className="h-3 w-3" />
                              {completedLabs}
                            </span>
                          )}
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground/30 group-hover:text-doctor group-hover:translate-x-0.5 transition-all" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}

            {/* Footer */}
            {!isLoading && !error && entries.length > 0 && (
              <div className="border-t bg-muted/10 px-5 py-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-muted-foreground">
                    Showing{" "}
                    <span className="font-medium text-foreground/70">
                      {entries.length}
                    </span>{" "}
                    of{" "}
                    <span className="font-medium text-foreground/70">
                      {stats.totalPatients}
                    </span>{" "}
                    patients
                  </p>
                  <Link
                    href="/doctor/dashboard"
                    className="flex items-center gap-1.5 text-xs font-medium text-doctor hover:text-doctor/80 transition-colors"
                  >
                    Back to Dashboard
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DoctorLayout>
  );
}
