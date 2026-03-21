import request from "@/utils/request";

// 获取机位列表
export const getmachineList = async () => {
  try {
    const response = await request.get('/machines');
    console.log(response);
    return response;
  } catch (error: any) {
    throw error;
  }
};

//修改机位状态
export const updateMachine = async (id: number, data: any) => {
  try {
    const response = await request.put(`/machines/${id}`, data);
    return response;
  } catch (error: any) {
    throw error;
  }
};

//上机
export const startMachine = async (data: any) => {
  try {
    const response = await request.post(`/usage-records/start`, data);
    return response;
  } catch (error: any) {
    throw error;
  }
};  

// 下机
export const endMachine = async (data: any) => {
  try {
    const response = await request.post(`/usage-records/end`, data);
    return response;
  } catch (error: any) {
    throw error;
  }
};

// 修改机位单价
export const priceMachine = async (id:any, data: any) => {
  try {
    const response = await request.patch(`/machines/${id}/hourly-rate`, data);
    return response;
  } catch (error: any) {
    throw error;
  }
};

export const addMachine = async (data: any) => {
  try {
    const response = await request.post(`/machines/add`, data);
    return response;
  } catch (error: any) {
    throw error;
  }
};