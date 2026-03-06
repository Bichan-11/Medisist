export type UserRole = "DOCTOR" | "LAB";

export type CaseStatus =
  | "CREATED"
  | "TEST_REQUESTED"
  | "IN_PROGRESS"
  | "REPORT_READY"
  | "DIAGNOSED"
  | "CLOSED";

/** Patient record returned from /search-patient API */
export interface SearchedPatient {
  _id: string;
  name: string;
  age: number;
  gender: "M" | "F" | "O";
  phone: string;
  email: string;
  address: string;
  role: "PATIENT";
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  phone?: string;
  specialization?: string; // For doctors
  labName?: string; // For labs
  createdAt: Date;
}

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: "M" | "F" | "Other";
  contact: string;
  medicalHistory: string[];
  clinicalHistory: string;
  symptoms: string[];
  provisionalDiagnosis?: string;
  finalDiagnosis?: string;
  createdBy: string; // Doctor ID
  createdAt: Date;
  updatedAt: Date;
}

/** A single visit entry from /doctor/my-patients */
export interface Visit {
  _id: string;
  date: string;
  createdAt?: string;
  diagnosis: string;
  symptoms: string;
  labRequests: any[];
}

/** One entry from data.patients[] returned by /doctor/my-patients */
export interface PatientWithVisits {
  patient: {
    _id: string;
    name: string;
    phone: string;
    email: string;
    age: number;
    gender: "M" | "F" | "O";
    address: string;
  };
  visits: Visit[];
}

/** Response shape for GET /doctor/my-patients */
export interface MyPatientsResponse {
  patients: PatientWithVisits[];
  total: number;
}

// ── /doctor/my-patient/:id response types ────────────────────────────

/** Single lab-result parameter inside a lab request */
export interface LabResultParam {
  _id: string;
  slug: string;
  label: string;
  unit: string;
  value: string | number | null;
  required: boolean;
}

/** A lab request attached to a medical record */
export interface LabRequest {
  _id: string;
  testName: string;
  testCatalogId: string;
  status: string;
  isRequired: boolean;
  results: LabResultParam[];
}

/** Prescription item inside a medical record */
export interface PrescriptionItem {
  medicine: string;
  note: string;
}

/** A single medical record from /doctor/my-patient/:id */
export interface MedicalRecord {
  _id: string;
  patient: string; // patient ID ref
  doctor: {
    _id: string;
    name: string;
    phone: string;
    email: string;
  };
  symptoms: string;
  diagnosis: string;
  conclusion?: string;
  prescription: PrescriptionItem[];
  labRequests: LabRequest[];
  date: string;
  createdAt: string;
  updatedAt: string;
}

/** Patient info returned by /doctor/my-patient/:id */
export interface PatientInfo {
  _id: string;
  name: string;
  phone: string;
  email: string;
  age: number;
  gender: "M" | "F" | "O";
  address: string;
}

/** Full response shape for GET /doctor/my-patient/:id */
export interface PatientDetailResponse {
  patient: PatientInfo;
  medicalRecords: MedicalRecord[];
  totalRecords: number;
}

export interface TestRequest {
  id: string;
  patientId: string;
  patientName: string; // Minimal info for lab
  patientAge: number;
  patientGender: string;
  tests: string[]; // Array of test names
  status: CaseStatus;
  requestedBy: string; // Doctor ID
  requestedAt: Date;
  assignedTo?: string; // Lab ID
}

export interface LabReport {
  id: string;
  testRequestId: string;
  results: Record<string, TestResult>;
  uploadedBy: string; // Lab ID
  uploadedAt: Date;
  notes?: string;
}

export interface TestResult {
  testName: string;
  value: string | number;
  unit?: string;
  normalRange?: string;
  status?: "NORMAL" | "ABNORMAL" | "CRITICAL";
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

// ── Lab pending endpoint types (/api/lab/pending) ────────────────────

/** A single result parameter within a pending lab request */
export interface PendingLabResultParam {
  _id: string;
  slug: string;
  label: string;
  unit: string;
  value: string | number | null;
  required: boolean;
}

/** A single lab request (test) within a pending record */
export interface PendingLabRequest {
  _id: string;
  isRequired: boolean;
  status: string;
  testName: string;
  testCatalogId: string;
  results: PendingLabResultParam[];
}

/** A full pending lab record returned by GET /api/lab/pending */
export interface PendingLabRecord {
  _id: string;
  patient: {
    _id: string;
    phone: string;
    name: string;
    age: number;
    gender: string;
  };
  doctor: {
    _id: string;
    name: string;
  };
  diagnosis: string;
  symptoms: string;
  labRequests: PendingLabRequest[];
}
