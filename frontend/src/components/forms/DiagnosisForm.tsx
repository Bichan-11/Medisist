"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useForm, useFieldArray } from "react-hook-form";
import { useEffect, useRef, useState } from "react";
import { Plus, X, Loader2 } from "lucide-react";

export interface MedicineItem {
  name: string;
  notes?: string;
}

export interface DiagnosisFormData {
  symptomsDescription: string;
  clinicalHistory: string;
  provisionalDiagnosis: string;
  medicalTestReferral: boolean;
  selectedTests: string[];
  testParameters: Record<string, string[]>; // map testId -> selected parameter slugs
  prescriptions: MedicineItem[];
}

interface DiagnosisFormProps {
  onSubmit: (data: DiagnosisFormData) => void;
  isSubmitting?: boolean;
  submitLabel?: string;
  onCancel?: () => void;
  fetchTests?: () => Promise<any[]>; // returns array of tests { id, name }
}

export function DiagnosisForm({
  onSubmit,
  isSubmitting = false,
  submitLabel = "Submit Diagnosis",
  onCancel,
  fetchTests,
}: DiagnosisFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    control,
    setValue,
    formState: { errors },
  } = useForm<DiagnosisFormData>({
    defaultValues: {
      symptomsDescription: "",
      clinicalHistory: "",
      provisionalDiagnosis: "",
      medicalTestReferral: false,
      selectedTests: [],
      testParameters: {},
      prescriptions: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "prescriptions",
  });

  const [availableTests, setAvailableTests] = useState<any[]>([]);
  const [testsLoading, setTestsLoading] = useState(false);
  const [testsError, setTestsError] = useState<string | null>(null);

  const referral = watch("medicalTestReferral");
  const selectedTests = watch("selectedTests") || [];

  // Keep a stable ref to fetchTests so we don't re-trigger the effect
  // when the parent re-renders with a new inline arrow function.
  const fetchTestsRef = useRef(fetchTests);
  fetchTestsRef.current = fetchTests;

  // Track whether tests have already been loaded so we only fetch once.
  const testsLoadedRef = useRef(false);

  // Ensure referral defaults to `false` (No) on initial mount so the No radio is selected.
  useEffect(() => {
    setValue("medicalTestReferral", false);
    // only run on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // Only fetch when referral switches to true AND tests haven't been loaded yet.
    if (!referral) {
      return;
    }
    if (testsLoadedRef.current) {
      return; // already loaded, skip
    }

    const fn = fetchTestsRef.current;
    if (!fn) return;

    let cancelled = false;
    const load = async () => {
      setTestsLoading(true);
      setTestsError(null);
      try {
        const raw: any = await fn();

        // Normalize common response shapes so we always get an array.
        let list: any[] = [];
        if (Array.isArray(raw)) {
          list = raw;
        } else if (raw && Array.isArray(raw.data)) {
          list = raw.data;
        } else if (raw && raw.data && Array.isArray(raw.data.data)) {
          list = raw.data.data;
        } else if (raw && Array.isArray(raw.tests)) {
          list = raw.tests;
        } else if (raw && Array.isArray(raw.results)) {
          list = raw.results;
        } else if (raw && Array.isArray(raw.data?.tests)) {
          list = raw.data.tests;
        } else {
          const arr = Object.values(raw ?? {}).find((v) => Array.isArray(v));
          list = Array.isArray(arr) ? arr : [];
        }

        if (!cancelled) {
          setAvailableTests(list);
          testsLoadedRef.current = true;
        }
      } catch (err: any) {
        if (!cancelled) {
          setTestsError(err?.message || "Failed to load tests");
          setAvailableTests([]);
        }
      } finally {
        if (!cancelled) setTestsLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [referral]); // only depends on referral, NOT fetchTests

  const onAddMedicine = () => append({ name: "", notes: "" });

  const internalSubmit = (data: DiagnosisFormData) => {
    onSubmit(data);
  };

  return (
    <form onSubmit={handleSubmit(internalSubmit)} className="space-y-5">
      {/* Symptoms description */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Symptoms Description</label>
        <textarea
          {...register("symptomsDescription")}
          placeholder="Describe the presenting symptoms..."
          rows={3}
          className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        />
      </div>

      {/* Clinical History */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Clinical History</label>
        <textarea
          {...register("clinicalHistory")}
          placeholder="Describe clinical history..."
          rows={3}
          className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        />
      </div>

      {/* Provisional Diagnosis */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Provisional Diagnosis *</label>
        <Input
          placeholder="Initial diagnosis..."
          {...register("provisionalDiagnosis", {
            required: "Provisional diagnosis is required",
          })}
          className={errors.provisionalDiagnosis ? "border-destructive" : ""}
        />
        {errors.provisionalDiagnosis && (
          <p className="text-sm text-destructive">
            {errors.provisionalDiagnosis.message}
          </p>
        )}
      </div>

      {/* Medical Test Referral */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Medical Test Referral</label>
        <div className="flex items-center gap-4">
          <label className="inline-flex items-center gap-2">
            <input
              type="radio"
              value={"yes"}
              {...register("medicalTestReferral", { valueAsNumber: false })}
              onChange={() => setValue("medicalTestReferral", true)}
              checked={referral === true}
            />
            Yes
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="radio"
              value={"no"}
              {...register("medicalTestReferral")}
              onChange={() => setValue("medicalTestReferral", false)}
              checked={referral === false}
            />
            No
          </label>
        </div>

        {referral && (
          <div className="mt-3">
            {testsLoading ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" /> Loading tests...
              </div>
            ) : testsError ? (
              <p className="text-sm text-destructive">{testsError}</p>
            ) : availableTests.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No tests available
              </p>
            ) : (
              <div className="space-y-3">
                {availableTests.map((t: any) => {
                  const id = String(t._id || t.id || t.name);
                  const label = t.name || t.label || id;
                  const params: any[] = Array.isArray(t.parameters)
                    ? t.parameters
                    : [];

                  const isChecked = selectedTests.includes(id);

                  return (
                    <div key={id} className="border rounded-md p-3">
                      <label className="inline-flex items-center gap-2">
                        <input
                          type="checkbox"
                          value={id}
                          {...register("selectedTests")}
                        />
                        <span className="text-sm font-medium">{label}</span>
                      </label>

                      {/* Parameter multi-select for this test (shown when test is selected) */}
                      {isChecked && (
                        <div className="mt-2">
                          <label className="text-sm text-muted-foreground block mb-2">
                            Select Parameters
                          </label>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {params.map((p: any) => (
                              <label
                                key={p.slug || p._id}
                                className="inline-flex items-center gap-2"
                              >
                                <input
                                  type="checkbox"
                                  value={p.slug}
                                  {...register(`testParameters.${id}` as const)}
                                />
                                <span className="text-sm">{p.label}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Prescriptions (only when doctor chooses NO for test referral) */}
      {!referral && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium">Prescriptions</label>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onAddMedicine}
            >
              <Plus className="h-4 w-4 mr-1" /> Add Medicine
            </Button>
          </div>

          <div className="space-y-2">
            {fields.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No medicines added
              </p>
            )}

            {fields.map((field, index) => (
              <div
                key={field.id}
                className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-start"
              >
                <input
                  placeholder="Medicine name"
                  {...register(`prescriptions.${index}.name` as const, {
                    required: true,
                  })}
                  className="rounded-md border border-input px-3 py-2"
                />
                <input
                  placeholder="Notes / instructions"
                  {...register(`prescriptions.${index}.notes` as const)}
                  className="rounded-md border border-input px-3 py-2 sm:col-span-2"
                />
                <div className="sm:col-span-3">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => remove(index)}
                  >
                    Remove
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <Button
          type="submit"
          className="bg-doctor hover:bg-doctor/90 flex-1"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Submitting...
            </>
          ) : (
            submitLabel
          )}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
