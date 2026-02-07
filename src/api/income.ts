import request from "@/utils/request";

export const getallIncome = async (data: any)=> {
  try {
    const response = await request.post(`/income/statistics`, data);
    return response;
  } catch (error: any) {
    throw error;
  }
};

export const getIncomeDaily = async (data: any) => {
  try {
    const response = await request.post(`/income/statistics/daily`, data);
    return response;
  } catch (error: any) {
    throw error;
  }
};  

export const getIncomeMonthly = async (data: any) => {
  try {
    const response = await request.post(`/income/statistics/monthly`,data);
    return response;
  } catch (error: any) {
    throw error;
  }
};  

//按机位类型统计收入
export const getIncomeType = async (data: any) => {
  try {
    const response = await request.post(`/income/statistics/machine-type`, data);
    return response;
  } catch (error: any) {
    throw error;
  }
};  