"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  DiagnosisForm,
  type DiagnosisFormData,
} from "@/components/forms/DiagnosisForm";
import { patientService } from "@/services/patient.service";
import { labService } from "@/services/lab.service";
import type { SearchedPatient } from "@/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { User, Phone, Mail, MapPin } from "lucide-react";

interface PatientDiagnosisModalProps {
  patient: SearchedPatient;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PatientDiagnosisModal({
  patient,
  open,
  onOpenChange,
}: PatientDiagnosisModalProps) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (data: DiagnosisFormData) => {
      if (data.medicalTestReferral) {
        // Medical test referral selected — send all selected tests + their params
        const labTests = (data.selectedTests || []).map((testCatalogId) => ({
          testCatalogId,
          selectedParams: data.testParameters?.[testCatalogId] ?? [],
        }));

        return patientService.createPatient({
          patientId: patient._id,
          diagnosis: data.provisionalDiagnosis,
          symptoms: data.symptomsDescription,
          labTests,
        });
      } else {
        // No referral — send prescriptions
        return patientService.createPatient({
          patientId: patient._id,
          diagnosis: data.provisionalDiagnosis,
          symptoms: data.symptomsDescription,
          prescription: (data.prescriptions || []).map((p) => ({
            medicine: p.name,
            note: p.notes || "",
          })),
        });
      }
    },
    onSuccess: (res) => {
      toast.success("Patient record created successfully!");
      queryClient.invalidateQueries({ queryKey: ["patients"] });
      onOpenChange(false);
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || "Failed to create patient record",
      );
    },
  });

  const genderLabel =
    patient.gender === "M"
      ? "Male"
      : patient.gender === "F"
        ? "Female"
        : "Other";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Patient Diagnosis</DialogTitle>
          <DialogDescription>
            Review patient information and add diagnosis details
          </DialogDescription>
        </DialogHeader>

        {/* Read-only Patient Info */}
        <div className="rounded-lg border bg-muted/30 p-4 space-y-4">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Patient Information
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                <User className="h-3 w-3" />
                Full Name
              </label>
              <Input value={patient.name} disabled className="bg-muted" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">
                  Age
                </label>
                <Input
                  value={String(patient.age)}
                  disabled
                  className="bg-muted"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">
                  Gender
                </label>
                <Input value={genderLabel} disabled className="bg-muted" />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                <Phone className="h-3 w-3" />
                Phone
              </label>
              <Input value={patient.phone} disabled className="bg-muted" />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                <Mail className="h-3 w-3" />
                Email
              </label>
              <Input value={patient.email} disabled className="bg-muted" />
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                <MapPin className="h-3 w-3" />
                Address
              </label>
              <Input value={patient.address} disabled className="bg-muted" />
            </div>
          </div>
        </div>

        {/* Editable Diagnosis Form */}
        <div className="pt-2">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">
            Diagnosis Details
          </h3>
          <DiagnosisForm
            onSubmit={(data) => mutation.mutate(data)}
            isSubmitting={mutation.isPending}
            submitLabel="Create Patient Record"
            onCancel={() => onOpenChange(false)}
            fetchTests={async () => {
              const res = await labService.getAvailableTests();
              if (res.success) return (res.data as any)?.catalogs ?? [];
              throw new Error(res.message || "Failed to fetch tests");
            }}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
