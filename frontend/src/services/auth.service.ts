import { apiClient } from "./api.service";
import { LoginRequest, RegisterRequest, ApiResponse } from "@/types/api";
import { User } from "@/types";
import { API_PATHS } from "@/api/apiPath";

export const authService = {
  login: async (
    data: LoginRequest,
  ): Promise<ApiResponse<{ user: User; token: string }>> => {
    const response = await apiClient.post(API_PATHS.AUTH.LOGIN, data);
    return response.data;
  },

  register: async (
    data: RegisterRequest,
  ): Promise<ApiResponse<{ user: User; token: string }>> => {
    const response = await apiClient.post(API_PATHS.AUTH.REGISTER, data);
    return response.data;
  },

  me: async (): Promise<ApiResponse<{ user: User }>> => {
    const response = await apiClient.get(API_PATHS.AUTH.ME);
    return response.data;
  },
};
