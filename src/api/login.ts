import request from "@/utils/request";

export interface LoginParams {
  username: string;
  password: string;
}

export interface LoginResult {
  message: string;
  token: string;
  user: {
    id: number;
    username: string;
    role: string;
  }
}

export const login = async (params: LoginParams): Promise<LoginResult> => {
  try {
    const response = await request.post('/auth/login', params);
    return response.data;
  } catch (error: any) {
    throw error;
  }
};