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
import {
  Users,
  FileText,
  Clock,
  CheckCircle2,
  Search,
  Plus,
  Loader2,
  AlertCircle,
  ArrowRight,
  TrendingUp,
  Stethoscope,
  CalendarDays,
  Mail,
  Phone,
  ChevronRight,
  Sparkles,
  ClipboardList,
  HeartPulse,
} from "lucide-react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { patientService } from "@/services/patient.service";
import { useAuthStore } from "@/store/auth.store";
import { Input } from "@/components/ui/input";
import { useState, useMemo } from "react";
import { PatientDiagnosisModal } from "@/components/modals/PatientDiagnosisModal";
import type { SearchedPatient, PatientWithVisits } from "@/types";
import { toast } from "sonner";
import { format } from "date-fns";

export default function DoctorDashboard() {
  const { user } = useAuthStore();
  const [searchEmail, setSearchEmail] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [foundPatient, setFoundPatient] = useState<SearchedPatient | null>(
    null,
  );
  const [modalOpen, setModalOpen] = useState(false);

  const handleSearchByEmail = async () => {
    const email = searchEmail.trim();
    if (!email) return;
    setSearching(true);
    setSearchError(null);
    try {
      const res = await patientService.searchByEmail(email);
      if (res.success && res.data?.patient) {
        setFoundPatient(res.data.patient);
        setModalOpen(true);
      } else {
        setSearchError("No patient found with this email.");
        toast.error("No patient found with this email.");
      }
    } catch (err: any) {
      const msg =
        err.response?.data?.message || "Search failed. Please try again.";
      setSearchError(msg);
      toast.error(msg);
    } finally {
      setSearching(false);
    }
  };

  const handleModalClose = (open: boolean) => {
    setModalOpen(open);
    if (!open) {
      setFoundPatient(null);
      setSearchEmail("");
    }
  };

  const { data: patientsData, isLoading } = useQuery({
    queryKey: ["patients"],
    queryFn: patientService.getAll,
  });

  // Extract patients array from the API shape: data.patients[].patient + visits[]
  const patientEntries: PatientWithVisits[] = useMemo(() => {
    const raw = patientsData?.data;
    if (!raw) return [];
    if (raw && Array.isArray((raw as any).patients)) {
      return (raw as any).patients as PatientWithVisits[];
    }
    if (Array.isArray(raw)) {
      return raw.map((p: any) => ({ patient: p, visits: [] }));
    }
    return [];
  }, [patientsData]);

  // Flatten all labRequests from all visits across all patients
  const allLabRequests = useMemo(
    () =>
      patientEntries.flatMap((entry) =>
        (entry.visits ?? []).flatMap((v) => v.labRequests ?? []),
      ),
    [patientEntries],
  );

  const stats = useMemo(
    () => ({
      totalPatients: patientEntries.length,
      pendingTests: allLabRequests.filter(
        (lr: any) => lr.status === "PENDING" || lr.status === "TEST_REQUESTED",
      ).length,
      reportsReady: allLabRequests.filter(
        (lr: any) => lr.status === "COMPLETED" || lr.status === "REPORT_READY",
      ).length,
      totalVisits: patientEntries.reduce(
        (sum, e) => sum + (e.visits?.length ?? 0),
        0,
      ),
    }),
    [patientEntries, allLabRequests],
  );

  const recentPatients = patientEntries.slice(0, 5);

  // Recent activity from visits across all patients (latest 6)
  const recentActivity = useMemo(() => {
    const activities: {
      type: "visit" | "lab_pending" | "lab_completed";
      label: string;
      detail: string;
      date: string;
      patientName: string;
    }[] = [];

    patientEntries.forEach((entry) => {
      (entry.visits ?? []).forEach((visit) => {
        const dateStr = visit.createdAt || visit.date;
        if (dateStr) {
          activities.push({
            type: "visit",
            label: visit.diagnosis || "Consultation",
            detail: visit.symptoms || "General checkup",
            date: dateStr,
            patientName: entry.patient.name,
          });
        }
        (visit.labRequests ?? []).forEach((lr: any) => {
          if (lr.status === "COMPLETED" || lr.status === "REPORT_READY") {
            activities.push({
              type: "lab_completed",
              label: lr.testName || "Lab Test",
              detail: "Report ready",
              date:
                lr.updatedAt || lr.createdAt || visit.createdAt || visit.date,
              patientName: entry.patient.name,
            });
          } else if (
            lr.status === "PENDING" ||
            lr.status === "TEST_REQUESTED"
          ) {
            activities.push({
              type: "lab_pending",
              label: lr.testName || "Lab Test",
              detail: "Awaiting results",
              date: lr.createdAt || visit.createdAt || visit.date,
              patientName: entry.patient.name,
            });
          }
        });
      });
    });

    return activities
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 6);
  }, [patientEntries]);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  const todayFormatted = format(new Date(), "EEEE, MMMM d, yyyy");

  const statCards = [
    {
      label: "Total Patients",
      value: stats.totalPatients,
      subtitle: "Active cases in your care",
      icon: Users,
      iconColor: "text-doctor",
      iconBg: "bg-doctor/10",
      borderColor: "border-doctor/10 hover:border-doctor/30",
      ringColor: "ring-doctor/5",
    },
    {
      label: "Total Consultations",
      value: stats.totalVisits,
      subtitle: "Across all patients",
      icon: ClipboardList,
      iconColor: "text-primary",
      iconBg: "bg-primary/10",
      borderColor: "border-primary/10 hover:border-primary/30",
      ringColor: "ring-primary/5",
    },
    {
      label: "Pending Tests",
      value: stats.pendingTests,
      subtitle: "Awaiting lab results",
      icon: Clock,
      iconColor: "text-status-pending",
      iconBg: "bg-status-pending/10",
      borderColor: "border-status-pending/10 hover:border-status-pending/30",
      ringColor: "ring-status-pending/5",
    },
    {
      label: "Reports Ready",
      value: stats.reportsReady,
      subtitle: "Ready for your review",
      icon: CheckCircle2,
      iconColor: "text-status-completed",
      iconBg: "bg-status-completed/10",
      borderColor:
        "border-status-completed/10 hover:border-status-completed/30",
      ringColor: "ring-status-completed/5",
    },
  ];

  const activityIcon = (type: string) => {
    switch (type) {
      case "lab_completed":
        return (
          <div className="h-8 w-8 rounded-full bg-status-completed/10 flex items-center justify-center ring-2 ring-status-completed/5">
            <CheckCircle2 className="h-4 w-4 text-status-completed" />
          </div>
        );
      case "lab_pending":
        return (
          <div className="h-8 w-8 rounded-full bg-status-pending/10 flex items-center justify-center ring-2 ring-status-pending/5">
            <Clock className="h-4 w-4 text-status-pending" />
          </div>
        );
      default:
        return (
          <div className="h-8 w-8 rounded-full bg-doctor/10 flex items-center justify-center ring-2 ring-doctor/5">
            <Stethoscope className="h-4 w-4 text-doctor" />
          </div>
        );
    }
  };

  return (
    <DoctorLayout>
      <div className="space-y-8">
        {/* ── Hero Header ──────────────────────────────────────── */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-doctor/5 via-doctor/[0.02] to-transparent border border-doctor/10 p-6 sm:p-8">
          {/* Decorative background pattern */}
          <div className="absolute inset-0 opacity-[0.03]">
            <div className="absolute -right-12 -top-12 h-64 w-64 rounded-full bg-doctor" />
            <div className="absolute -left-8 -bottom-8 h-48 w-48 rounded-full bg-primary" />
          </div>

          <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="hidden sm:flex h-14 w-14 shrink-0 rounded-2xl bg-gradient-to-br from-doctor to-doctor/80 items-center justify-center shadow-lg shadow-doctor/20">
                <Stethoscope className="h-7 w-7 text-doctor-foreground" />
              </div>
              <div className="space-y-1.5">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  {getGreeting()},{" "}
                  <span className="text-doctor">
                     {user?.name?.split(" ").slice(-1)[0] || "Doctor"}
                  </span>
                </h1>
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <CalendarDays className="h-3.5 w-3.5" />
                  {todayFormatted}
                </p>
                <p className="text-sm text-muted-foreground/80 max-w-md">
                  Here&apos;s an overview of your practice. You have{" "}
                  <span className="font-medium text-foreground">
                    {stats.pendingTests}
                  </span>{" "}
                  pending tests and{" "}
                  <span className="font-medium text-foreground">
                    {stats.reportsReady}
                  </span>{" "}
                  reports ready for review.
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
                  View Reports
                </Link>
              </Button>
              <Button
                className="bg-doctor hover:bg-doctor/90 shadow-md shadow-doctor/20"
                asChild
              >
                <Link href="/doctor/patients">
                  <Users className="h-4 w-4 mr-2" />
                  All Patients
                </Link>
              </Button>
            </div>
          </div>
        </div>

        {/* ── Search / New Consultation ────────────────────────── */}
        <Card className="border-2 border-dashed border-doctor/15 bg-gradient-to-r from-doctor/[0.02] to-transparent shadow-sm">
          <CardContent className="py-5 px-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="flex items-center gap-2.5 shrink-0">
                <div className="h-9 w-9 rounded-xl bg-doctor/10 flex items-center justify-center">
                  <Sparkles className="h-4 w-4 text-doctor" />
                </div>
                <div>
                  <p className="text-sm font-semibold">New Consultation</p>
                  <p className="text-xs text-muted-foreground">
                    Search patient by email
                  </p>
                </div>
              </div>

              <div className="flex-1 flex items-center gap-2.5 w-full">
                <div className="relative flex-1">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                  <Input
                    type="email"
                    placeholder="patient@example.com"
                    value={searchEmail}
                    onChange={(e) => {
                      setSearchEmail(e.target.value);
                      if (searchError) setSearchError(null);
                    }}
                    onKeyDown={(e) =>
                      e.key === "Enter" && handleSearchByEmail()
                    }
                    className={`pl-9 h-10 bg-background/80 backdrop-blur-sm transition-shadow focus-visible:shadow-md ${
                      searchError
                        ? "border-destructive focus-visible:ring-destructive"
                        : "focus-visible:border-doctor/40"
                    }`}
                  />
                </div>
                <Button
                  className="bg-doctor hover:bg-doctor/90 shadow-sm shadow-doctor/15 h-10 px-6 transition-all hover:shadow-md hover:shadow-doctor/20"
                  onClick={handleSearchByEmail}
                  disabled={searching || !searchEmail.trim()}
                >
                  {searching ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Search className="h-4 w-4 mr-2" />
                  )}
                  {searching ? "Searching..." : "Search"}
                </Button>
              </div>
            </div>
            {searchError && (
              <div className="mt-3 ml-0 sm:ml-[158px] flex items-center gap-2 rounded-lg bg-destructive/5 border border-destructive/10 px-3 py-2">
                <AlertCircle className="h-3.5 w-3.5 text-destructive shrink-0" />
                <p className="text-xs text-destructive font-medium">
                  {searchError}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Patient Diagnosis Modal */}
        {foundPatient && (
          <PatientDiagnosisModal
            patient={foundPatient}
            open={modalOpen}
            onOpenChange={handleModalClose}
          />
        )}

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

        {/* ── Two-Column: Recent Patients + Activity ───────────── */}
        <div className="grid gap-6 lg:grid-cols-5">
          {/* ── Recent Patients (3/5 width) ──────────────────── */}
          <Card className="lg:col-span-3 overflow-hidden border shadow-sm">
            <CardHeader className="border-b bg-gradient-to-r from-muted/40 to-muted/20 py-4 px-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-xl bg-doctor/10 flex items-center justify-center">
                    <Users className="h-4 w-4 text-doctor" />
                  </div>
                  <div>
                    <CardTitle className="text-base">Recent Patients</CardTitle>
                    <CardDescription className="text-xs mt-0.5">
                      Your most recent patient cases
                    </CardDescription>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-doctor hover:text-doctor hover:bg-doctor/5 gap-1"
                  asChild
                >
                  <Link href="/doctor/patients">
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
                    <Loader2 className="h-7 w-7 animate-spin text-doctor mx-auto" />
                    <p className="text-sm text-muted-foreground">
                      Loading patients...
                    </p>
                  </div>
                </div>
              ) : recentPatients.length === 0 ? (
                <div className="text-center py-20 px-4">
                  <div className="h-16 w-16 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-4">
                    <Users className="h-8 w-8 text-muted-foreground/40" />
                  </div>
                  <p className="font-semibold text-foreground/80 mb-1">
                    No patients yet
                  </p>
                  <p className="text-sm text-muted-foreground mb-5 max-w-sm mx-auto">
                    Search a patient by email above to create your first
                    consultation.
                  </p>
                  <Button
                    className="bg-doctor hover:bg-doctor/90 shadow-sm"
                    size="sm"
                    asChild
                  >
                    <Link href="/doctor/patients/new">
                      <Plus className="h-4 w-4 mr-1.5" />
                      Add Patient
                    </Link>
                  </Button>
                </div>
              ) : (
                <div className="divide-y">
                  {recentPatients.map((entry, index) => {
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
                        key={id}
                        href={`/doctor/patients/${id}`}
                        className={`flex items-center justify-between px-5 py-4 ${rowBg} hover:bg-doctor/[0.03] transition-all duration-200 group cursor-pointer`}
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          <div className="h-11 w-11 shrink-0 rounded-full bg-gradient-to-br from-doctor/25 to-doctor/5 flex items-center justify-center border border-doctor/10 shadow-sm transition-shadow group-hover:shadow-md group-hover:shadow-doctor/10">
                            <span className="text-sm font-bold text-doctor">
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
                            {latestVisit && (
                              <div className="flex items-center gap-2 text-xs">
                                <span className="text-muted-foreground/70 truncate max-w-[200px]">
                                  {latestVisit.diagnosis || "No diagnosis"}
                                </span>
                                <span className="text-border">•</span>
                                <span className="text-muted-foreground/60">
                                  {(latestVisit.createdAt ||
                                    latestVisit.date) &&
                                  !isNaN(
                                    new Date(
                                      latestVisit.createdAt || latestVisit.date,
                                    ).getTime(),
                                  )
                                    ? format(
                                        new Date(
                                          latestVisit.createdAt ||
                                            latestVisit.date,
                                        ),
                                        "MMM d, yyyy",
                                      )
                                    : "Unknown date"}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0 ml-4">
                          {/* Inline mini-stats badges */}
                          <div className="hidden sm:flex items-center gap-2">
                            <span className="inline-flex items-center gap-1 rounded-md bg-doctor/5 border border-doctor/10 px-2 py-0.5 text-[11px] font-medium text-doctor">
                              <ClipboardList className="h-3 w-3" />
                              {visitCount}
                            </span>
                            {pendingLabs > 0 && (
                              <span className="inline-flex items-center gap-1 rounded-md bg-status-pending/10 border border-status-pending/15 px-2 py-0.5 text-[11px] font-medium text-status-pending">
                                <Clock className="h-3 w-3" />
                                {pendingLabs}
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
              {!isLoading && recentPatients.length > 0 && (
                <div className="border-t bg-muted/10 px-5 py-3">
                  <Link
                    href="/doctor/patients"
                    className="flex items-center justify-center gap-2 text-xs font-medium text-doctor hover:text-doctor/80 transition-colors"
                  >
                    View all {stats.totalPatients} patients
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          {/* ── Recent Activity (2/5 width) ──────────────────── */}
          <Card className="lg:col-span-2 overflow-hidden border shadow-sm">
            <CardHeader className="border-b bg-gradient-to-r from-muted/40 to-muted/20 py-4 px-5">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center">
                  <HeartPulse className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-base">Recent Activity</CardTitle>
                  <CardDescription className="text-xs mt-0.5">
                    Latest updates from your cases
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="flex items-center justify-center py-16">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : recentActivity.length === 0 ? (
                <div className="text-center py-16 px-4">
                  <div className="h-12 w-12 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-3">
                    <HeartPulse className="h-6 w-6 text-muted-foreground/40" />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    No recent activity
                  </p>
                </div>
              ) : (
                <div className="divide-y">
                  {recentActivity.map((activity, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-3 px-5 py-3.5 hover:bg-accent/30 transition-colors"
                    >
                      {activityIcon(activity.type)}
                      <div className="flex-1 min-w-0 space-y-0.5">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-medium truncate leading-tight">
                            {activity.label}
                          </p>
                        </div>
                        <p className="text-xs text-muted-foreground truncate">
                          {activity.patientName} — {activity.detail}
                        </p>
                        <p className="text-[11px] text-muted-foreground/60">
                          {activity.date &&
                          !isNaN(new Date(activity.date).getTime())
                            ? format(new Date(activity.date), "MMM d, h:mm a")
                            : ""}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Footer link */}
              {!isLoading && recentActivity.length > 0 && (
                <div className="border-t bg-muted/10 px-5 py-3">
                  <Link
                    href="/doctor/reports"
                    className="flex items-center justify-center gap-2 text-xs font-medium text-primary hover:text-primary/80 transition-colors"
                  >
                    View all lab reports
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* ── Quick Actions Footer ─────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link href="/doctor/patients" className="group">
            <Card className="border border-border/60 hover:border-doctor/30 hover:shadow-md transition-all duration-300 hover:-translate-y-0.5">
              <CardContent className="flex items-center gap-4 py-4 px-5">
                <div className="h-10 w-10 rounded-xl bg-doctor/10 flex items-center justify-center group-hover:bg-doctor/15 transition-colors">
                  <Users className="h-5 w-5 text-doctor" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold">Manage Patients</p>
                  <p className="text-xs text-muted-foreground">
                    View & manage all patient records
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground/30 group-hover:text-doctor group-hover:translate-x-0.5 transition-all" />
              </CardContent>
            </Card>
          </Link>

          <Link href="/doctor/reports" className="group">
            <Card className="border border-border/60 hover:border-status-completed/30 hover:shadow-md transition-all duration-300 hover:-translate-y-0.5">
              <CardContent className="flex items-center gap-4 py-4 px-5">
                <div className="h-10 w-10 rounded-xl bg-status-completed/10 flex items-center justify-center group-hover:bg-status-completed/15 transition-colors">
                  <FileText className="h-5 w-5 text-status-completed" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold">Lab Reports</p>
                  <p className="text-xs text-muted-foreground">
                    Review lab test results
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground/30 group-hover:text-status-completed group-hover:translate-x-0.5 transition-all" />
              </CardContent>
            </Card>
          </Link>

          <Link href="/doctor/patients/new" className="group">
            <Card className="border border-border/60 hover:border-primary/30 hover:shadow-md transition-all duration-300 hover:-translate-y-0.5">
              <CardContent className="flex items-center gap-4 py-4 px-5">
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/15 transition-colors">
                  <Plus className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold">New Patient</p>
                  <p className="text-xs text-muted-foreground">
                    Register a new patient record
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground/30 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>
    </DoctorLayout>
  );
}
