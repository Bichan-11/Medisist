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
import { Input } from "@/components/ui/input";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { labService } from "@/services/lab.service";
import type {
  PendingLabRecord,
  PendingLabRequest,
  PendingLabResultParam,
} from "@/types";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowLeft,
  Loader2,
  FlaskConical,
  User,
  Save,
  Phone,
  Stethoscope,
  CheckCircle2,
  Clock,
  AlertCircle,
  ChevronRight,
  Activity,
  ClipboardList,
  ArrowRight,
  CalendarDays,
  Shield,
} from "lucide-react";
import Link from "next/link";
import { useState, useEffect, useMemo, useCallback } from "react";

// ── helpers ──────────────────────────────────────────────────────────

function statusBadge(status: string) {
  const s = status.toUpperCase();
  const styles: Record<string, string> = {
    PENDING:
      "bg-status-pending/10 text-status-pending border-status-pending/30",
    TEST_REQUESTED:
      "bg-status-pending/10 text-status-pending border-status-pending/30",
    IN_PROGRESS:
      "bg-status-progress/10 text-status-progress border-status-progress/30",
    COMPLETED:
      "bg-status-completed/10 text-status-completed border-status-completed/30",
    REPORT_READY:
      "bg-status-completed/10 text-status-completed border-status-completed/30",
  };
  const icons: Record<string, React.ReactNode> = {
    PENDING: <Clock className="h-3 w-3" />,
    TEST_REQUESTED: <Clock className="h-3 w-3" />,
    IN_PROGRESS: <Activity className="h-3 w-3" />,
    COMPLETED: <CheckCircle2 className="h-3 w-3" />,
    REPORT_READY: <CheckCircle2 className="h-3 w-3" />,
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full border ${styles[s] || "bg-muted text-muted-foreground border-border"}`}
    >
      {icons[s]}
      {s.replace(/_/g, " ")}
    </span>
  );
}

/** Flat map key: "recordId:labRequestId:resultId" */
type ValueMap = Record<string, string>;

// ── Component ────────────────────────────────────────────────────────

export default function TestDetailPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const recordId = params.id as string;

  // Map of resultId -> entered value string
  const [values, setValues] = useState<ValueMap>({});

  const {
    data: apiData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["lab-pending-record", recordId],
    queryFn: () => labService.getPending("PENDING"),
    enabled: !!recordId,
  });

  // Robustly extract the array then find our record
  const record: PendingLabRecord | undefined = useMemo(() => {
    if (!apiData) return undefined;
    let list: PendingLabRecord[] = [];
    if (Array.isArray(apiData)) list = apiData;
    else if (Array.isArray(apiData.data)) list = apiData.data;
    else if (apiData.data && Array.isArray(apiData.data.data))
      list = apiData.data.data;
    else if (Array.isArray(apiData.records)) list = apiData.records;
    else if (Array.isArray(apiData.labRecords)) list = apiData.labRecords;
    else if (Array.isArray(apiData.pendingRecords))
      list = apiData.pendingRecords;
    return list.find((r) => r._id === recordId);
  }, [apiData, recordId]);

  // Seed value map from API data when record loads (only required tests & params)
  useEffect(() => {
    if (!record) return;
    const initial: ValueMap = {};
    record.labRequests
      .filter((lr) => lr.isRequired)
      .forEach((lr) => {
        lr.results
          .filter((r) => r.required)
          .forEach((r) => {
            initial[r._id] = r.value != null ? String(r.value) : "";
          });
      });
    setValues(initial);
  }, [record]);

  const updateValue = useCallback((resultId: string, val: string) => {
    setValues((prev) => ({ ...prev, [resultId]: val }));
  }, []);

  // Check if all required fields are filled (only required tests & params)
  const allRequiredFilled = useMemo(() => {
    if (!record) return false;
    return record.labRequests
      .filter((lr) => lr.isRequired)
      .every((lr) =>
        lr.results
          .filter((r) => r.required)
          .every((r) => {
            const v = values[r._id];
            return v !== undefined && v.trim() !== "";
          }),
      );
  }, [record, values]);

  // Progress tracking
  const progress = useMemo(() => {
    if (!record) return { filled: 0, total: 0, percentage: 0 };
    const requiredParams = record.labRequests
      .filter((lr) => lr.isRequired)
      .flatMap((lr) => lr.results.filter((r) => r.required));
    const total = requiredParams.length;
    const filled = requiredParams.filter((r) => {
      const v = values[r._id];
      return v !== undefined && v.trim() !== "";
    }).length;
    return {
      filled,
      total,
      percentage: total > 0 ? (filled / total) * 100 : 0,
    };
  }, [record, values]);

  // ── submit mutation ──────────────────────────────────────────────

  const submitMutation = useMutation({
    mutationFn: () => {
      if (!record) throw new Error("No record");
      const payload = {
        labRequests: record.labRequests
          .filter((lr) => lr.isRequired)
          .map((lr) => ({
            _id: lr._id,
            results: lr.results
              .filter((r) => r.required && (values[r._id] ?? "").trim() !== "")
              .map((r) => ({
                _id: r._id,
                value: values[r._id],
              })),
          })),
      };
      return labService.submitResults(recordId, payload);
    },
    onSuccess: () => {
      toast.success("Results submitted successfully!");
      queryClient.invalidateQueries({ queryKey: ["lab-pending"] });
      queryClient.invalidateQueries({
        queryKey: ["lab-pending-record", recordId],
      });
      router.push("/lab/test-queue");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to submit results");
    },
  });

  // ── loading / error states ───────────────────────────────────────

  if (isLoading) {
    return (
      <LabLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center space-y-3">
            <Loader2 className="h-8 w-8 animate-spin text-lab mx-auto" />
            <p className="text-sm text-muted-foreground">
              Loading test details…
            </p>
          </div>
        </div>
      </LabLayout>
    );
  }

  if (error || !record) {
    return (
      <LabLayout>
        <div className="text-center py-20 space-y-4">
          <div className="h-16 w-16 rounded-2xl bg-destructive/10 flex items-center justify-center mx-auto">
            <AlertCircle className="h-8 w-8 text-destructive" />
          </div>
          <div className="space-y-1">
            <p className="font-semibold text-foreground/80">Record not found</p>
            <p className="text-sm text-muted-foreground">
              The lab record could not be loaded.
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() => router.push("/lab/test-queue")}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Test Queue
          </Button>
        </div>
      </LabLayout>
    );
  }

  const p = record.patient;
  const initials = p.name
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  // Only show required lab tests
  const requiredLabRequests = record.labRequests.filter((lr) => lr.isRequired);

  // ── render ───────────────────────────────────────────────────────

  return (
    <LabLayout>
      <div className="space-y-8 max-w-5xl mx-auto">
        {/* ── Breadcrumb ─────────────────────────────────────── */}
        <nav className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Link
            href="/lab/test-queue"
            className="hover:text-foreground transition-colors"
          >
            Test Queue
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-foreground font-medium truncate max-w-[200px]">
            {p.name}
          </span>
        </nav>

        {/* ── Hero Header ──────────────────────────────────────── */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-lab/5 via-lab/[0.02] to-transparent border border-lab/10 p-6 sm:p-8">
          {/* Decorative background pattern */}
          <div className="absolute inset-0 opacity-[0.03]">
            <div className="absolute -right-12 -top-12 h-64 w-64 rounded-full bg-lab" />
            <div className="absolute -left-8 -bottom-8 h-48 w-48 rounded-full bg-primary" />
          </div>

          <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <Button
                variant="ghost"
                size="icon"
                className="shrink-0 hover:bg-lab/5 mt-1"
                asChild
              >
                <Link href="/lab/test-queue">
                  <ArrowLeft className="h-5 w-5" />
                </Link>
              </Button>
              <div className="h-14 w-14 shrink-0 rounded-2xl bg-gradient-to-br from-lab/25 to-lab/5 flex items-center justify-center border border-lab/10 shadow-sm">
                <span className="text-lg font-bold text-lab">{initials}</span>
              </div>
              <div className="space-y-1.5">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  {p.name}
                </h1>
                <div className="flex items-center gap-2 text-sm text-muted-foreground flex-wrap">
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
                <p className="text-sm text-muted-foreground/80">
                  <span className="font-medium text-foreground">
                    {requiredLabRequests.length}
                  </span>{" "}
                  required test
                  {requiredLabRequests.length !== 1 ? "s" : ""} to process •{" "}
                  <span className="font-medium text-foreground">
                    {progress.filled}
                  </span>
                  /{progress.total} parameters filled
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Button
                className="bg-lab hover:bg-lab/90 shadow-md shadow-lab/20"
                onClick={() => submitMutation.mutate()}
                disabled={!allRequiredFilled || submitMutation.isPending}
              >
                {submitMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Submitting…
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Submit Results
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Progress bar */}
          {progress.total > 0 && (
            <div className="relative mt-5">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-muted-foreground font-medium">
                  Completion Progress
                </span>
                <span className="font-semibold text-lab">
                  {Math.round(progress.percentage)}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-muted/50 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-lab to-lab/80 transition-all duration-500 ease-out"
                  style={{ width: `${progress.percentage}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* ── Patient & Doctor Info Card ──────────────────────── */}
        <Card className="overflow-hidden border shadow-sm">
          <CardHeader className="border-b bg-gradient-to-r from-muted/40 to-muted/20 py-4 px-5">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-lab/10 flex items-center justify-center">
                <User className="h-4 w-4 text-lab" />
              </div>
              <div>
                <CardTitle className="text-base">
                  Patient & Referral Info
                </CardTitle>
                <CardDescription className="text-xs mt-0.5">
                  Basic patient details and referring doctor
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-5 pb-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-4 text-sm">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide flex items-center gap-1.5">
                  <User className="h-3 w-3" />
                  Name
                </p>
                <p className="font-semibold text-foreground/90">{p.name}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide flex items-center gap-1.5">
                  <CalendarDays className="h-3 w-3" />
                  Age
                </p>
                <p className="font-semibold text-foreground/90">
                  {p.age} years
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
                  Gender
                </p>
                <p className="font-semibold text-foreground/90">
                  {p.gender === "M"
                    ? "Male"
                    : p.gender === "F"
                      ? "Female"
                      : "Other"}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide flex items-center gap-1.5">
                  <Phone className="h-3 w-3" />
                  Phone
                </p>
                <p className="font-semibold text-foreground/90">
                  {p.phone || "N/A"}
                </p>
              </div>
              <div className="space-y-1 col-span-2 sm:col-span-4 pt-2 border-t border-border/40">
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide flex items-center gap-1.5">
                  <Stethoscope className="h-3 w-3" />
                  Referring Doctor
                </p>
                <p className="font-semibold text-foreground/90">
                  {record.doctor.name}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* ── Section Title: Lab Tests ────────────────────────── */}
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-lab/10 flex items-center justify-center">
            <FlaskConical className="h-4 w-4 text-lab" />
          </div>
          <div>
            <h2 className="text-base font-semibold">Required Lab Tests</h2>
            <p className="text-xs text-muted-foreground">
              {requiredLabRequests.length} required test
              {requiredLabRequests.length !== 1 ? "s" : ""} to process — enter
              parameter values below
            </p>
          </div>
        </div>

        {/* ── Lab Test Cards ──────────────────────────────────── */}
        {requiredLabRequests.map((lr, testIndex) => {
          const requiredResults = lr.results.filter((r) => r.required);
          const filledCount = requiredResults.filter((r) => {
            const v = values[r._id];
            return v !== undefined && v.trim() !== "";
          }).length;
          const testProgress =
            requiredResults.length > 0
              ? (filledCount / requiredResults.length) * 100
              : 0;

          return (
            <Card
              key={lr._id}
              className="overflow-hidden border shadow-sm hover:shadow-md transition-all duration-300"
            >
              {/* Test header */}
              <CardHeader className="border-b bg-gradient-to-r from-muted/40 to-muted/20 py-4 px-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-xl bg-lab/10 flex items-center justify-center">
                      <FlaskConical className="h-4 w-4 text-lab" />
                    </div>
                    <div>
                      <CardTitle className="text-sm font-semibold">
                        {lr.testName}
                      </CardTitle>
                      <CardDescription className="text-xs mt-0.5">
                        {filledCount}/{requiredResults.length} parameters filled
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {testProgress === 100 && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-status-completed bg-status-completed/10 border border-status-completed/20 px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="h-3 w-3" />
                        Done
                      </span>
                    )}
                    {statusBadge(lr.status)}
                  </div>
                </div>

                {/* Mini progress bar */}
                <div className="mt-3 h-1.5 rounded-full bg-muted/50 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ease-out ${
                      testProgress === 100 ? "bg-status-completed" : "bg-lab/70"
                    }`}
                    style={{ width: `${testProgress}%` }}
                  />
                </div>
              </CardHeader>

              {/* Parameters form — only required */}
              <CardContent className="py-4 px-5">
                <div className="space-y-3">
                  {requiredResults.map((r, paramIndex) => {
                    const isFilled = (values[r._id] ?? "").trim() !== "";
                    return (
                      <div
                        key={r._id}
                        className={`flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 p-3.5 rounded-xl border transition-all duration-200 ${
                          isFilled
                            ? "bg-status-completed/[0.03] border-status-completed/15"
                            : "bg-muted/20 border-transparent hover:border-lab/10"
                        }`}
                      >
                        {/* Label & unit */}
                        <div className="sm:w-52 shrink-0 space-y-0.5">
                          <p className="text-sm font-medium flex items-center gap-1.5">
                            <span
                              className={`h-5 w-5 rounded-md text-[10px] font-bold flex items-center justify-center shrink-0 ${
                                isFilled
                                  ? "bg-status-completed/10 text-status-completed"
                                  : "bg-lab/10 text-lab"
                              }`}
                            >
                              {isFilled ? "✓" : paramIndex + 1}
                            </span>
                            {r.label}
                            <span className="text-destructive text-xs">*</span>
                          </p>
                          {r.unit && (
                            <p className="text-[11px] text-muted-foreground ml-[26px]">
                              Unit: {r.unit}
                            </p>
                          )}
                        </div>

                        {/* Input */}
                        <div className="flex-1">
                          <Input
                            placeholder={`Enter ${r.label.toLowerCase()} value${r.unit ? ` (${r.unit})` : ""}`}
                            value={values[r._id] ?? ""}
                            onChange={(e) => updateValue(r._id, e.target.value)}
                            className={`h-10 bg-background transition-shadow focus-visible:shadow-md ${
                              isFilled
                                ? "border-status-completed/20 focus-visible:border-status-completed/40"
                                : "border-border focus-visible:border-lab/40"
                            }`}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          );
        })}

        {/* ── Submit Footer Card ──────────────────────────────── */}
        <Card
          className={`border-2 transition-all duration-300 ${
            allRequiredFilled
              ? "border-status-completed/30 bg-gradient-to-r from-status-completed/[0.03] to-transparent"
              : "border-lab/20 bg-gradient-to-r from-lab/[0.02] to-transparent"
          }`}
        >
          <CardContent className="py-5 px-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div
                  className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${
                    allRequiredFilled ? "bg-status-completed/10" : "bg-lab/10"
                  }`}
                >
                  {allRequiredFilled ? (
                    <CheckCircle2 className="h-5 w-5 text-status-completed" />
                  ) : (
                    <Shield className="h-5 w-5 text-lab" />
                  )}
                </div>
                <div>
                  <p className="font-semibold">Submit Test Results</p>
                  <p className="text-sm text-muted-foreground">
                    {allRequiredFilled
                      ? "All required fields are filled. Ready to submit."
                      : `${progress.filled} of ${progress.total} required fields filled. Complete all fields to submit.`}
                  </p>
                </div>
              </div>
              <Button
                className={`px-6 h-11 text-sm font-semibold transition-all ${
                  allRequiredFilled
                    ? "bg-status-completed hover:bg-status-completed/90 shadow-md shadow-status-completed/15 hover:shadow-lg hover:shadow-status-completed/20"
                    : "bg-lab hover:bg-lab/90 shadow-md shadow-lab/15"
                }`}
                onClick={() => submitMutation.mutate()}
                disabled={!allRequiredFilled || submitMutation.isPending}
              >
                {submitMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Submitting…
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Submit Results
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* ── Navigation Footer ──────────────────────────────── */}
        <div className="flex items-center justify-between pt-2 pb-4">
          <Button
            variant="ghost"
            className="text-muted-foreground hover:text-lab gap-2"
            asChild
          >
            <Link href="/lab/test-queue">
              <ArrowLeft className="h-4 w-4" />
              Back to Test Queue
            </Link>
          </Button>
          <Button
            variant="ghost"
            className="text-muted-foreground hover:text-lab gap-2"
            asChild
          >
            <Link href="/lab/dashboard">
              Dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </LabLayout>
  );
}
