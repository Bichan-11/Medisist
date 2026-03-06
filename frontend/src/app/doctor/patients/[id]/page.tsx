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
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { patientService } from "@/services/patient.service";
import type {
  PatientDetailResponse,
  PatientInfo,
  MedicalRecord,
  PrescriptionItem,
} from "@/types";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowLeft,
  Loader2,
  Plus,
  X,
  FileText,
  FlaskConical,
  Edit2,
  Save,
  User,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Stethoscope,
  Pill,
  ClipboardList,
  AlertCircle,
  ChevronRight,
  Clock,
  CheckCircle2,
  TrendingUp,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import { useState, useMemo } from "react";
import { format } from "date-fns";

// ── helpers ──────────────────────────────────────────────────────────

function statusBadge(status: string) {
  const s = status.toUpperCase();
  const styles: Record<string, string> = {
    PENDING:
      "bg-status-pending/10 text-status-pending border-status-pending/30",
    TEST_REQUESTED:
      "bg-status-pending/10 text-status-pending border-status-pending/30",
    COMPLETED:
      "bg-status-completed/10 text-status-completed border-status-completed/30",
    REPORT_READY:
      "bg-status-completed/10 text-status-completed border-status-completed/30",
    IN_PROGRESS:
      "bg-status-progress/10 text-status-progress border-status-progress/30",
  };
  return (
    <span
      className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${styles[s] || "bg-muted text-muted-foreground border-border"}`}
    >
      {s.replace(/_/g, " ")}
    </span>
  );
}

// ── Editable medical-record state ────────────────────────────────────

interface RecordEditState {
  symptoms: string;
  diagnosis: string;
  conclusion: string;
  prescriptions: PrescriptionItem[];
}

// ── Component ────────────────────────────────────────────────────────

export default function PatientDetailPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const patientId = params.id as string;

  // Map of recordId -> edit state (only present while editing)
  const [editing, setEditing] = useState<Record<string, RecordEditState>>({});

  // ── query ────────────────────────────────────────────────────────

  const { data, isLoading, error } = useQuery({
    queryKey: ["patient", patientId],
    queryFn: () => patientService.getById(patientId),
    enabled: !!patientId,
  });

  // Extract from API response
  const raw = data?.data as any as PatientDetailResponse | undefined;
  const patientInfo: PatientInfo | undefined = raw?.patient;
  const medicalRecords: MedicalRecord[] = raw?.medicalRecords ?? [];

  // Sort latest-first
  const sortedRecords = [...medicalRecords].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  // Aggregate stats from records
  const recordStats = useMemo(() => {
    const allLabs = medicalRecords.flatMap((r) => r.labRequests ?? []);
    return {
      totalRecords: medicalRecords.length,
      totalPrescriptions: medicalRecords.reduce(
        (sum, r) => sum + (r.prescription?.length ?? 0),
        0,
      ),
      totalLabTests: allLabs.length,
      pendingLabs: allLabs.filter(
        (lr) => lr.status === "PENDING" || lr.status === "TEST_REQUESTED",
      ).length,
      completedLabs: allLabs.filter(
        (lr) => lr.status === "COMPLETED" || lr.status === "REPORT_READY",
      ).length,
    };
  }, [medicalRecords]);

  // ── mutations ────────────────────────────────────────────────────

  const updateRecordMutation = useMutation({
    mutationFn: ({
      recordId,
      payload,
    }: {
      recordId: string;
      payload: Partial<RecordEditState>;
    }) => patientService.update(recordId, payload as any),
    onSuccess: (_res, vars) => {
      toast.success("Medical record updated!");
      setEditing((prev) => {
        const next = { ...prev };
        delete next[vars.recordId];
        return next;
      });
      queryClient.invalidateQueries({ queryKey: ["patient", patientId] });
    },
    onError: (err: any) => {
      toast.error(
        err.response?.data?.message || "Failed to update medical record",
      );
    },
  });

  // ── edit helpers ─────────────────────────────────────────────────

  const startEditing = (rec: MedicalRecord) => {
    setEditing((prev) => ({
      ...prev,
      [rec._id]: {
        symptoms: rec.symptoms,
        diagnosis: rec.diagnosis,
        conclusion: rec.conclusion ?? "",
        prescriptions: rec.prescription.length
          ? rec.prescription.map((p) => ({ ...p }))
          : [],
      },
    }));
  };

  const cancelEditing = (id: string) => {
    setEditing((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const patchEdit = (id: string, patch: Partial<RecordEditState>) => {
    setEditing((prev) => ({
      ...prev,
      [id]: { ...prev[id], ...patch },
    }));
  };

  const addMedicine = (id: string) => {
    setEditing((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        prescriptions: [...prev[id].prescriptions, { medicine: "", note: "" }],
      },
    }));
  };

  const removeMedicine = (id: string, idx: number) => {
    setEditing((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        prescription: prev[id].prescriptions.filter((_, i) => i !== idx),
      },
    }));
  };

  const updateMedicine = (
    id: string,
    idx: number,
    field: keyof PrescriptionItem,
    value: string,
  ) => {
    setEditing((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        prescriptions: prev[id].prescriptions.map((p, i) =>
          i === idx ? { ...p, [field]: value } : p,
        ),
      },
    }));
  };

  const handleSave = (recordId: string) => {
    const state = editing[recordId];
    if (!state) return;
    updateRecordMutation.mutate({ recordId, payload: state });
  };

  // ── loading / error states ───────────────────────────────────────

  if (isLoading) {
    return (
      <DoctorLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center space-y-3">
            <Loader2 className="h-8 w-8 animate-spin text-doctor mx-auto" />
            <p className="text-sm text-muted-foreground">
              Loading patient details…
            </p>
          </div>
        </div>
      </DoctorLayout>
    );
  }

  if (error || !patientInfo) {
    return (
      <DoctorLayout>
        <div className="text-center py-24 space-y-4">
          <div className="h-16 w-16 rounded-2xl bg-destructive/10 flex items-center justify-center mx-auto">
            <AlertCircle className="h-8 w-8 text-destructive" />
          </div>
          <div className="space-y-1">
            <p className="font-semibold text-foreground/80">
              Patient not found
            </p>
            <p className="text-sm text-muted-foreground">
              The patient record could not be loaded.
            </p>
          </div>
          <Button
            variant="outline"
            className="border-doctor/20 text-doctor hover:bg-doctor/5 hover:text-doctor"
            onClick={() => router.push("/doctor/patients")}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Patients
          </Button>
        </div>
      </DoctorLayout>
    );
  }

  const initials = patientInfo.name
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  // ── render ───────────────────────────────────────────────────────

  return (
    <DoctorLayout>
      <div className="space-y-8 max-w-5xl mx-auto">
        {/* ── Breadcrumb ─────────────────────────────────────── */}
        <nav className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Link
            href="/doctor/dashboard"
            className="hover:text-foreground transition-colors"
          >
            Dashboard
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link
            href="/doctor/patients"
            className="hover:text-foreground transition-colors"
          >
            Patients
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-foreground font-medium truncate max-w-[200px]">
            {patientInfo.name}
          </span>
        </nav>

        {/* ── Patient Hero Header ────────────────────────────── */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-doctor/5 via-doctor/[0.02] to-transparent border border-doctor/10 p-6 sm:p-8">
          {/* Decorative blurs */}
          <div className="absolute inset-0 opacity-[0.03]">
            <div className="absolute -right-12 -top-12 h-64 w-64 rounded-full bg-doctor" />
            <div className="absolute -left-8 -bottom-8 h-48 w-48 rounded-full bg-primary" />
          </div>

          <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <Button
                variant="ghost"
                size="icon"
                className="shrink-0 hover:bg-doctor/10 -ml-2 mt-0.5"
                asChild
              >
                <Link href="/doctor/patients">
                  <ArrowLeft className="h-5 w-5" />
                </Link>
              </Button>
              <div className="h-14 w-14 shrink-0 rounded-2xl bg-gradient-to-br from-doctor to-doctor/80 flex items-center justify-center shadow-lg shadow-doctor/20">
                <span className="text-lg font-bold text-doctor-foreground">
                  {initials}
                </span>
              </div>
              <div className="space-y-1.5">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight truncate">
                  {patientInfo.name}
                </h1>
                <div className="flex items-center gap-3 text-sm text-muted-foreground flex-wrap">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {patientInfo.age} yrs
                  </span>
                  <span className="text-border">•</span>
                  <span>
                    {patientInfo.gender === "M"
                      ? "Male"
                      : patientInfo.gender === "F"
                        ? "Female"
                        : "Other"}
                  </span>
                  {patientInfo.phone && (
                    <>
                      <span className="text-border">•</span>
                      <span className="flex items-center gap-1">
                        <Phone className="h-3.5 w-3.5" />
                        {patientInfo.phone}
                      </span>
                    </>
                  )}
                </div>
                <p className="text-sm text-muted-foreground/80">
                  <span className="font-medium text-foreground">
                    {sortedRecords.length}
                  </span>{" "}
                  medical record{sortedRecords.length !== 1 ? "s" : ""} •{" "}
                  <span className="font-medium text-foreground">
                    {recordStats.totalLabTests}
                  </span>{" "}
                  lab test{recordStats.totalLabTests !== 1 ? "s" : ""}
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
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  All Patients
                </Link>
              </Button>
            </div>
          </div>
        </div>

        {/* ── Quick Stats ────────────────────────────────────── */}
        <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Medical Records",
              value: recordStats.totalRecords,
              icon: ClipboardList,
              iconColor: "text-doctor",
              iconBg: "bg-doctor/10",
              borderColor: "border-doctor/10 hover:border-doctor/30",
              ringColor: "ring-doctor/5",
            },
            {
              label: "Prescriptions",
              value: recordStats.totalPrescriptions,
              icon: Pill,
              iconColor: "text-primary",
              iconBg: "bg-primary/10",
              borderColor: "border-primary/10 hover:border-primary/30",
              ringColor: "ring-primary/5",
            },
            {
              label: "Pending Tests",
              value: recordStats.pendingLabs,
              icon: Clock,
              iconColor: "text-status-pending",
              iconBg: "bg-status-pending/10",
              borderColor:
                "border-status-pending/10 hover:border-status-pending/30",
              ringColor: "ring-status-pending/5",
            },
            {
              label: "Reports Ready",
              value: recordStats.completedLabs,
              icon: CheckCircle2,
              iconColor: "text-status-completed",
              iconBg: "bg-status-completed/10",
              borderColor:
                "border-status-completed/10 hover:border-status-completed/30",
              ringColor: "ring-status-completed/5",
            },
          ].map((stat) => (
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
                  <TrendingUp className="h-3.5 w-3.5 text-muted-foreground/40" />
                </div>
                <div className="space-y-0.5">
                  <p className="text-2xl font-bold tracking-tight tabular-nums">
                    {stat.value}
                  </p>
                  <p className="text-xs font-semibold text-foreground/70">
                    {stat.label}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* ── Patient Information (read-only) ────────────────── */}
        <Card className="overflow-hidden border shadow-sm">
          <CardHeader className="border-b bg-gradient-to-r from-muted/40 to-muted/20 py-4 px-5">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-doctor/10 flex items-center justify-center">
                <User className="h-4 w-4 text-doctor" />
              </div>
              <div>
                <CardTitle className="text-base">Patient Information</CardTitle>
                <CardDescription className="text-xs mt-0.5">
                  Contact &amp; demographic details
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6 pb-5 px-5">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-5 text-sm">
              {[
                {
                  icon: User,
                  label: "Full Name",
                  value: patientInfo.name,
                },
                {
                  icon: Phone,
                  label: "Phone",
                  value: patientInfo.phone || "N/A",
                },
                {
                  icon: Mail,
                  label: "Email",
                  value: patientInfo.email || "N/A",
                },
                {
                  icon: Calendar,
                  label: "Age",
                  value: `${patientInfo.age} years`,
                },
                {
                  icon: User,
                  label: "Gender",
                  value:
                    patientInfo.gender === "M"
                      ? "Male"
                      : patientInfo.gender === "F"
                        ? "Female"
                        : "Other",
                },
                {
                  icon: MapPin,
                  label: "Address",
                  value: patientInfo.address || "N/A",
                },
              ].map((field) => (
                <div key={field.label} className="space-y-1.5 group/field">
                  <p className="text-[11px] text-muted-foreground flex items-center gap-1.5 font-semibold uppercase tracking-wider">
                    <field.icon className="h-3 w-3" />
                    {field.label}
                  </p>
                  <p className="font-medium text-foreground/90 truncate bg-muted/20 rounded-lg px-3 py-2 border border-border/40">
                    {field.value}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* ── Medical Records Section Header ─────────────────── */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-doctor/10 flex items-center justify-center">
              <ClipboardList className="h-4 w-4 text-doctor" />
            </div>
            <div>
              <h2 className="text-base font-semibold">Medical Records</h2>
              <p className="text-xs text-muted-foreground">
                {sortedRecords.length} record
                {sortedRecords.length !== 1 ? "s" : ""} on file — sorted by most
                recent
              </p>
            </div>
          </div>
          {sortedRecords.length > 0 && (
            <span className="text-xs font-medium text-muted-foreground bg-muted/50 border border-border/40 px-2.5 py-1 rounded-md hidden sm:inline-flex">
              {sortedRecords.length} total
            </span>
          )}
        </div>

        {sortedRecords.length === 0 ? (
          <Card className="border shadow-sm">
            <CardContent className="py-20 text-center">
              <div className="h-16 w-16 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-4">
                <FileText className="h-8 w-8 text-muted-foreground/40" />
              </div>
              <p className="font-semibold text-foreground/80 mb-1">
                No records yet
              </p>
              <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                No medical records found for this patient. Start a new
                consultation from the dashboard.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {sortedRecords.map((rec, recIndex) => {
              const isEditing = !!editing[rec._id];
              const editState = editing[rec._id];
              const recLabPending = (rec.labRequests ?? []).filter(
                (lr) =>
                  lr.status === "PENDING" || lr.status === "TEST_REQUESTED",
              ).length;
              const recLabDone = (rec.labRequests ?? []).filter(
                (lr) =>
                  lr.status === "COMPLETED" || lr.status === "REPORT_READY",
              ).length;

              return (
                <Card
                  key={rec._id}
                  className={`overflow-hidden border transition-all duration-300 ${isEditing ? "ring-2 ring-doctor/20 shadow-lg border-doctor/20" : "shadow-sm hover:shadow-md"}`}
                >
                  {/* Record header */}
                  <CardHeader className="border-b bg-gradient-to-r from-muted/40 to-muted/20 py-4 px-5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-10 w-10 rounded-xl bg-doctor/10 flex items-center justify-center shrink-0">
                          <span className="text-sm font-bold text-doctor">
                            #{sortedRecords.length - recIndex}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <CardTitle className="text-sm font-semibold flex items-center gap-2">
                            <Calendar className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                            {rec.createdAt &&
                            !isNaN(new Date(rec.createdAt).getTime())
                              ? format(
                                  new Date(rec.createdAt),
                                  "MMMM d, yyyy • h:mm a",
                                )
                              : "Unknown date"}
                          </CardTitle>
                          <CardDescription className="text-xs flex items-center gap-1 mt-1">
                            <Stethoscope className="h-3 w-3 shrink-0" />
                            <span className="truncate">
                              {rec.doctor?.name || "Unknown Doctor"}
                              {rec.doctor?.email
                                ? ` • ${rec.doctor.email}`
                                : ""}
                            </span>
                          </CardDescription>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {/* Mini badges for lab status */}
                        <div className="hidden sm:flex items-center gap-1.5">
                          {recLabPending > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-status-pending/10 border border-status-pending/15 px-2 py-0.5 text-[11px] font-medium text-status-pending">
                              <Clock className="h-3 w-3" />
                              {recLabPending}
                            </span>
                          )}
                          {recLabDone > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-status-completed/10 border border-status-completed/15 px-2 py-0.5 text-[11px] font-medium text-status-completed">
                              <CheckCircle2 className="h-3 w-3" />
                              {recLabDone}
                            </span>
                          )}
                        </div>

                        {!isEditing ? (
                          <Button
                            variant="outline"
                            size="sm"
                            className="shrink-0 hover:border-doctor/30 hover:text-doctor"
                            onClick={() => startEditing(rec)}
                          >
                            <Edit2 className="h-3.5 w-3.5 mr-1.5" />
                            Edit
                          </Button>
                        ) : (
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              className="bg-doctor hover:bg-doctor/90 shadow-sm shadow-doctor/15"
                              onClick={() => handleSave(rec._id)}
                              disabled={updateRecordMutation.isPending}
                            >
                              {updateRecordMutation.isPending ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                              ) : (
                                <Save className="h-3.5 w-3.5 mr-1.5" />
                              )}
                              Save
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => cancelEditing(rec._id)}
                            >
                              Cancel
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="py-6 px-5 space-y-6">
                    {/* ── Clinical details ────────────────── */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      {/* Symptoms */}
                      <div className="space-y-2">
                        <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                          <span className="h-1.5 w-1.5 rounded-full bg-status-pending" />
                          Symptoms
                        </p>
                        {isEditing ? (
                          <textarea
                            value={editState.symptoms}
                            onChange={(e) =>
                              patchEdit(rec._id, { symptoms: e.target.value })
                            }
                            rows={3}
                            className="flex w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-doctor/30 focus-visible:border-doctor/40 transition-all resize-none"
                          />
                        ) : (
                          <p className="text-sm leading-relaxed bg-muted/20 rounded-lg px-3 py-2.5 border border-border/30">
                            {rec.symptoms || "—"}
                          </p>
                        )}
                      </div>

                      {/* Diagnosis */}
                      <div className="space-y-2">
                        <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                          <span className="h-1.5 w-1.5 rounded-full bg-doctor" />
                          Diagnosis
                        </p>
                        {isEditing ? (
                          <textarea
                            value={editState.diagnosis}
                            onChange={(e) =>
                              patchEdit(rec._id, { diagnosis: e.target.value })
                            }
                            rows={3}
                            className="flex w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-doctor/30 focus-visible:border-doctor/40 transition-all resize-none"
                          />
                        ) : (
                          <p className="text-sm leading-relaxed bg-muted/20 rounded-lg px-3 py-2.5 border border-border/30">
                            {rec.diagnosis || "—"}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* ── Prescription ─────────────────────── */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                          <Pill className="h-3.5 w-3.5" /> Prescription
                          {!isEditing && rec.prescription.length > 0 && (
                            <span className="ml-1 bg-primary/10 text-primary border border-primary/20 rounded-full text-[10px] px-1.5 py-0.5 font-bold">
                              {rec.prescription.length}
                            </span>
                          )}
                        </p>
                        {isEditing && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-7 text-xs hover:border-doctor/30 hover:text-doctor"
                            onClick={() => addMedicine(rec._id)}
                          >
                            <Plus className="h-3 w-3 mr-1" /> Add Medicine
                          </Button>
                        )}
                      </div>

                      {isEditing ? (
                        editState.prescriptions.length === 0 ? (
                          <div className="text-center py-8 border-2 border-dashed rounded-xl bg-muted/5">
                            <Pill className="h-6 w-6 mx-auto text-muted-foreground/30 mb-2" />
                            <p className="text-sm text-muted-foreground">
                              No medicines added. Click &quot;Add Medicine&quot;
                              to begin.
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            {editState.prescriptions.map((p, idx) => (
                              <div
                                key={idx}
                                className="flex items-start gap-2 group/rx bg-muted/10 rounded-lg p-2 border border-border/30"
                              >
                                <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-primary/10 text-primary text-xs font-bold shrink-0 mt-0.5">
                                  {idx + 1}
                                </div>
                                <Input
                                  placeholder="Medicine name"
                                  value={p.medicine}
                                  onChange={(e) =>
                                    updateMedicine(
                                      rec._id,
                                      idx,
                                      "medicine",
                                      e.target.value,
                                    )
                                  }
                                  className="flex-1 focus-visible:ring-doctor/30"
                                />
                                <Input
                                  placeholder="Notes / instructions"
                                  value={p.note}
                                  onChange={(e) =>
                                    updateMedicine(
                                      rec._id,
                                      idx,
                                      "note",
                                      e.target.value,
                                    )
                                  }
                                  className="flex-1 focus-visible:ring-doctor/30"
                                />
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="shrink-0 opacity-50 group-hover/rx:opacity-100 hover:bg-destructive/10 hover:text-destructive transition-all"
                                  onClick={() => removeMedicine(rec._id, idx)}
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </div>
                            ))}
                          </div>
                        )
                      ) : rec.prescription.length === 0 ? (
                        <p className="text-sm text-muted-foreground italic pl-1">
                          No prescription
                        </p>
                      ) : (
                        <div className="bg-muted/15 rounded-xl border border-border/30 divide-y divide-border/30">
                          {rec.prescription.map((p, i) => (
                            <div
                              key={i}
                              className="flex items-center gap-3 text-sm px-4 py-3 hover:bg-muted/20 transition-colors"
                            >
                              <span className="flex items-center justify-center h-6 w-6 rounded-lg bg-primary/10 text-primary text-[10px] font-bold shrink-0">
                                {i + 1}
                              </span>
                              <span className="font-medium">{p.medicine}</span>
                              {p.note && (
                                <span className="text-muted-foreground text-xs bg-muted/30 rounded-md px-2 py-0.5">
                                  {p.note}
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* ── Lab Requests ─────────────────────── */}
                    {rec.labRequests.length > 0 && (
                      <div className="space-y-3">
                        <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                          <FlaskConical className="h-3.5 w-3.5" /> Lab Requests
                          <span className="ml-1 bg-lab/10 text-lab border border-lab/20 rounded-full text-[10px] px-1.5 py-0.5 font-bold">
                            {rec.labRequests.length}
                          </span>
                        </p>

                        <div className="space-y-3">
                          {rec.labRequests.map((lr) => (
                            <div
                              key={lr._id}
                              className="border border-border/40 rounded-xl overflow-hidden shadow-sm"
                            >
                              {/* Test header */}
                              <div className="flex items-center justify-between bg-gradient-to-r from-muted/30 to-muted/10 px-4 py-3 border-b border-border/30">
                                <div className="flex items-center gap-2.5">
                                  <div className="h-8 w-8 rounded-xl bg-lab/10 flex items-center justify-center">
                                    <FlaskConical className="h-4 w-4 text-lab" />
                                  </div>
                                  <div>
                                    <p className="text-sm font-semibold leading-none">
                                      {lr.testName}
                                    </p>
                                    {lr.isRequired && (
                                      <span className="text-[10px] uppercase font-bold text-doctor mt-0.5 inline-block">
                                        Required
                                      </span>
                                    )}
                                  </div>
                                </div>
                                {statusBadge(lr.status)}
                              </div>

                              {/* Parameters table */}
                              <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                  <thead>
                                    <tr className="border-b bg-muted/10">
                                      <th className="text-left px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                                        Parameter
                                      </th>
                                      <th className="text-left px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                                        Unit
                                      </th>
                                      <th className="text-left px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                                        Value
                                      </th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {lr.results
                                      .filter((r) => r.required)
                                      .map((r, rIdx) => (
                                        <tr
                                          key={r._id}
                                          className={`border-b last:border-0 hover:bg-muted/20 transition-colors ${rIdx % 2 === 1 ? "bg-muted/5" : ""}`}
                                        >
                                          <td className="px-4 py-2.5 font-medium">
                                            {r.label}
                                          </td>
                                          <td className="px-4 py-2.5 text-muted-foreground text-xs">
                                            {r.unit || "—"}
                                          </td>
                                          <td className="px-4 py-2.5">
                                            {r.value != null ? (
                                              <span className="font-semibold text-foreground bg-status-completed/5 px-2 py-0.5 rounded-md">
                                                {r.value}
                                              </span>
                                            ) : (
                                              <span className="text-muted-foreground/60 italic text-xs">
                                                Awaiting
                                              </span>
                                            )}
                                          </td>
                                        </tr>
                                      ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* ── Conclusion ─────────────────────── */}
                    <div className="space-y-2">
                      <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-status-completed" />
                        Conclusion
                      </p>
                      {isEditing ? (
                        <textarea
                          value={editState.conclusion}
                          onChange={(e) =>
                            patchEdit(rec._id, { conclusion: e.target.value })
                          }
                          rows={3}
                          placeholder="Enter conclusion..."
                          className="flex w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-doctor/30 focus-visible:border-doctor/40 transition-all resize-none"
                        />
                      ) : (
                        <p className="text-sm leading-relaxed bg-muted/20 rounded-lg px-3 py-2.5 border border-border/30">
                          {rec.conclusion || (
                            <span className="text-muted-foreground italic">
                              No conclusion yet
                            </span>
                          )}
                        </p>
                      )}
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
            <Link href="/doctor/patients">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to All Patients
            </Link>
          </Button>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>
              {sortedRecords.length} record
              {sortedRecords.length !== 1 ? "s" : ""}
            </span>
            <span className="text-border">•</span>
            <span>
              {recordStats.totalLabTests} lab test
              {recordStats.totalLabTests !== 1 ? "s" : ""}
            </span>
          </div>
          <Button
            variant="ghost"
            className="text-muted-foreground hover:text-foreground"
            asChild
          >
            <Link href="/doctor/reports">
              Reports
              <ArrowRight className="h-4 w-4 ml-2" />
            </Link>
          </Button>
        </div>
      </div>
    </DoctorLayout>
  );
}
