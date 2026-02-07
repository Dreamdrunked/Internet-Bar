import request from "@/utils/request";

// 获取上机记录列表
export const getrecordList = async () => {
  try {
    const response = await request.get('/usage-records');
    console.log(response);
    return response;
  } catch (error: any) {
    throw error;
  }
};