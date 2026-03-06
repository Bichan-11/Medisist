import { apiClient } from "./api.service";
import { TestRequest, LabReport, PendingLabRecord } from "@/types";
import { ApiResponse } from "@/types/api";
import { API_PATHS } from "@/api/apiPath";

export const labService = {
  /** Fetch lab records by status from GET /api/lab/tests?status=<status>.
   *  Returns the raw Axios response data (whatever the API sends). */
  getPending: async (status: string = "PENDING"): Promise<any> => {
    const response = await apiClient.get(API_PATHS.LAB.TEST_QUEUE(status));
    return response.data;
  },

  /** Fetch all lab tests regardless of status from GET /api/lab/all-tests */
  getAllTests: async (): Promise<any> => {
    const response = await apiClient.get(API_PATHS.LAB.ALL_TEST_QUEUE);
    return response.data;
  },

  /** Legacy alias kept for backwards compat */
  getTestQueue: async (
    status: string = "PENDING",
  ): Promise<ApiResponse<TestRequest[]>> => {
    const response = await apiClient.get(API_PATHS.LAB.TEST_QUEUE(status));
    return response.data;
  },

  getTestRequest: async (id: string): Promise<ApiResponse<TestRequest>> => {
    const response = await apiClient.get(API_PATHS.LAB.TEST_REQUEST(id));
    return response.data;
  },

  /** Submit filled-in result values */
  submitResults: async (
    recordId: string,
    payload: {
      labRequests: Array<{
        _id: string;
        results: Array<{ _id: string; value: string | number }>;
      }>;
    },
  ): Promise<ApiResponse<any>> => {
    const response = await apiClient.patch(
      API_PATHS.LAB.SUBMIT_REPORT(recordId),
      payload,
    );
    return response.data;
  },

  submitReport: async (
    testRequestId: string,
    data: Partial<LabReport>,
  ): Promise<ApiResponse<LabReport>> => {
    const response = await apiClient.post(
      API_PATHS.LAB.SUBMIT_REPORT(testRequestId),
      data,
    );
    return response.data;
  },

  updateStatus: async (
    testRequestId: string,
    status: string,
  ): Promise<ApiResponse<TestRequest>> => {
    const response = await apiClient.put(
      API_PATHS.LAB.UPDATE_STATUS(testRequestId),
      { status },
    );
    return response.data;
  },

  getAvailableTests: async (): Promise<ApiResponse<any[]>> => {
    const response = await apiClient.get(API_PATHS.TESTS.LIST);
    return response.data;
  },
};
