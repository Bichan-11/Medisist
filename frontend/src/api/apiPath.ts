export const API_PATHS = {
  // Auth
  AUTH: {
    LOGIN: "/auth/login",
    REGISTER: "/auth/register",
    ME: "/auth/me",
  },

  // Patients
  PATIENTS: {
    BASE: "/doctor/my-patients",
    CREATE_PATIENT: "/doctor/patient-record",
    BY_ID: (id: string) => `/doctor/my-patient/${id}`,
    REQUEST_TESTS: (patientId: string) =>
      `/doctor/my-patients/${patientId}/tests`,
    TEST_REQUESTS: "/doctor/my-patients/test-requests",
    SEARCH_BY_EMAIL: (email: string) => `/doctor/search-patient?email=${email}`,
  },

  // Lab
  LAB: {
    TEST_QUEUE: (status: string) => `/lab/tests?status=${status}`,
    ALL_TEST_QUEUE: "/lab/all-tests",
    TEST_REQUEST: (id: string) => `/lab/test-requests/${id}`,
    SUBMIT_REPORT: (recordId: string) => `/lab/submit/${recordId}`,
    UPDATE_STATUS: (testRequestId: string) =>
      `/lab/test-requests/${testRequestId}/status`,
  },
  // Tests
  TESTS: {
    LIST: "/tests/catalog",
  },
} as const;
