import request from "@/utils/request";

// 获取用户列表
export const getuserList = async () => {
  try {
    const response = await request.get('/members');
    console.log(response);
    return response;
  } catch (error: any) {
    throw error;
  }
};

// 添加用户
export const addUser = async (data: any) => {
  try {
    const response = await request.post('/members', data);
    return response;
  } catch (error: any) {
    throw error;
  }
};
// {
//   "name": "张三",
//   "phone": "13800138001",
//   "balance": 100.00
// }

// 删除用户
export const deleteUser = async (id: number) => {
  try {
    const response = await request.delete(`/members/${id}`);
    return response;
  } catch (error: any) {
    throw error;
  }
};

// 用户充值
export const rechargeUser = async (id: number, data: any) => {
  try {
    const response = await request.post(`/members/${id}/recharge`, data);
    return response;
  } catch (error: any) {
    throw error;
  }
};

// 更新用户信息
export const updateUser = async (id: number, data: any) => {
  try {
    const response = await request.put(`/members/${id}`, data);
    return response;
  } catch (error: any) {
    throw error;
  }
};