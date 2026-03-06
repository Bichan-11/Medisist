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
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { patientService } from "@/services/patient.service";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { ArrowLeft, Loader2, Plus, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

interface PatientFormData {
  name: string;
  age: number;
  gender: "M" | "F" | "Other";
  contact: string;
  clinicalHistory: string;
  provisionalDiagnosis: string;
}

export default function NewPatientPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [symptomInput, setSymptomInput] = useState("");
  const [medicalHistory, setMedicalHistory] = useState<string[]>([]);
  const [historyInput, setHistoryInput] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PatientFormData>();

  const mutation = useMutation({
    mutationFn: (data: PatientFormData) =>
      patientService.create({
        ...data,
        age: Number(data.age),
        symptoms,
        medicalHistory,
      }),
    onSuccess: (res) => {
      toast.success("Patient created successfully!");
      queryClient.invalidateQueries({ queryKey: ["patients"] });
      const id = res.data?.id || (res.data as any)?._id;
      router.push(id ? `/doctor/patients/${id}` : "/doctor/patients");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to create patient");
    },
  });

  const addSymptom = () => {
    const val = symptomInput.trim();
    if (val && !symptoms.includes(val)) {
      setSymptoms([...symptoms, val]);
      setSymptomInput("");
    }
  };

  const addHistory = () => {
    const val = historyInput.trim();
    if (val && !medicalHistory.includes(val)) {
      setMedicalHistory([...medicalHistory, val]);
      setHistoryInput("");
    }
  };

  return (
    <DoctorLayout>
      <div className="space-y-6 max-w-2xl">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/doctor/patients">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">New Patient</h1>
            <p className="text-muted-foreground">Create a new patient record</p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Patient Information</CardTitle>
            <CardDescription>
              Enter the patient&apos;s details below
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleSubmit((data) => mutation.mutate(data))}
              className="space-y-6"
            >
              {/* Basic Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Full Name *</label>
                  <Input
                    placeholder="Patient name"
                    {...register("name", { required: "Name is required" })}
                    className={errors.name ? "border-destructive" : ""}
                  />
                  {errors.name && (
                    <p className="text-sm text-destructive">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Age *</label>
                  <Input
                    type="number"
                    placeholder="Age"
                    {...register("age", {
                      required: "Age is required",
                      min: { value: 0, message: "Invalid age" },
                      max: { value: 150, message: "Invalid age" },
                    })}
                    className={errors.age ? "border-destructive" : ""}
                  />
                  {errors.age && (
                    <p className="text-sm text-destructive">
                      {errors.age.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Gender *</label>
                  <select
                    {...register("gender", { required: "Gender is required" })}
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  >
                    <option value="">Select gender</option>
                    <option value="M">Male</option>
                    <option value="F">Female</option>
                    <option value="Other">Other</option>
                  </select>
                  {errors.gender && (
                    <p className="text-sm text-destructive">
                      {errors.gender.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Contact *</label>
                  <Input
                    placeholder="Phone number"
                    {...register("contact", {
                      required: "Contact is required",
                    })}
                    className={errors.contact ? "border-destructive" : ""}
                  />
                  {errors.contact && (
                    <p className="text-sm text-destructive">
                      {errors.contact.message}
                    </p>
                  )}
                </div>
              </div>

              {/* Symptoms */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Symptoms</label>
                <div className="flex gap-2">
                  <Input
                    placeholder="Add a symptom..."
                    value={symptomInput}
                    onChange={(e) => setSymptomInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addSymptom();
                      }
                    }}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={addSymptom}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                {symptoms.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {symptoms.map((s, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-doctor/10 text-doctor text-sm"
                      >
                        {s}
                        <button
                          type="button"
                          onClick={() =>
                            setSymptoms(symptoms.filter((_, idx) => idx !== i))
                          }
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Medical History */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Medical History</label>
                <div className="flex gap-2">
                  <Input
                    placeholder="Add medical history..."
                    value={historyInput}
                    onChange={(e) => setHistoryInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addHistory();
                      }
                    }}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={addHistory}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                {medicalHistory.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {medicalHistory.map((h, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-muted text-muted-foreground text-sm"
                      >
                        {h}
                        <button
                          type="button"
                          onClick={() =>
                            setMedicalHistory(
                              medicalHistory.filter((_, idx) => idx !== i),
                            )
                          }
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Clinical History */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Clinical History</label>
                <textarea
                  {...register("clinicalHistory")}
                  placeholder="Describe the clinical history..."
                  rows={3}
                  className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                />
              </div>

              {/* Provisional Diagnosis */}
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  Provisional Diagnosis
                </label>
                <Input
                  placeholder="Initial diagnosis..."
                  {...register("provisionalDiagnosis")}
                />
              </div>

              {/* Submit */}
              <div className="flex gap-3 pt-4">
                <Button
                  type="submit"
                  className="bg-doctor hover:bg-doctor/90"
                  disabled={mutation.isPending}
                >
                  {mutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    "Create Patient"
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.back()}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </DoctorLayout>
  );
}
