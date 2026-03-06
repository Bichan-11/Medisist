import { apiClient } from "./api.service";
import {
  Patient,
  TestRequest,
  SearchedPatient,
  MyPatientsResponse,
} from "@/types";
import { ApiResponse } from "@/types/api";
import { API_PATHS } from "@/api/apiPath";

export const patientService = {
  create: async (data: Partial<Patient>): Promise<ApiResponse<Patient>> => {
    const response = await apiClient.post(API_PATHS.PATIENTS.BASE, data);
    return response.data;
  },

  createPatient: async (
    payload: Record<string, any>,
  ): Promise<ApiResponse<any>> => {
    const response = await apiClient.post(
      API_PATHS.PATIENTS.CREATE_PATIENT,
      payload,
    );
    return response.data;
  },

  getAll: async (): Promise<ApiResponse<MyPatientsResponse>> => {
    const response = await apiClient.get(API_PATHS.PATIENTS.BASE);
    return response.data;
  },

  getById: async (id: string): Promise<ApiResponse<Patient>> => {
    const response = await apiClient.get(API_PATHS.PATIENTS.BY_ID(id));
    return response.data;
  },

  update: async (
    id: string,
    data: Partial<Patient>,
  ): Promise<ApiResponse<Patient>> => {
    const response = await apiClient.patch(API_PATHS.PATIENTS.BY_ID(id), data);
    return response.data;
  },

  requestTests: async (
    patientId: string,
    tests: string[],
  ): Promise<ApiResponse<TestRequest>> => {
    const response = await apiClient.post(
      API_PATHS.PATIENTS.REQUEST_TESTS(patientId),
      { tests },
    );
    return response.data;
  },

  getTestRequests: async (): Promise<ApiResponse<TestRequest[]>> => {
    const response = await apiClient.get(API_PATHS.LAB.TEST_QUEUE("pending"));
    return response.data;
  },

  searchByEmail: async (
    email: string,
  ): Promise<ApiResponse<{ patient: SearchedPatient }>> => {
    const response = await apiClient.get(
      API_PATHS.PATIENTS.SEARCH_BY_EMAIL(email),
    );
    return response.data;
  },
};
