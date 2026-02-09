import request from "@/utils/request";

export interface RegisterParams {
  username: string;
  password: string;
  role?: string;
}

export interface RegisterResult {
  message: string;
  token: string;
  user: {
    id: number;
    username: string;
    role: string;
  }
}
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

export const register = async (params: RegisterParams): Promise<any> => {

  try {

    const response = await request.post('/auth/register', params);

    return response.data;

  } catch (error: any) {

    throw error;

  }

};