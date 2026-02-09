import axios from 'axios';
import { ElMessage } from 'element-plus';
import router from '../router';

// 创建axios实例
const request = axios.create({
  baseURL: (import.meta.env.VITE_APP_API_BASE_URL || '').concat('/api'), // 手动设置后端地址，未配置时使用空字符串
  timeout: 10000,
});

// 添加请求拦截器
request.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token');
    if (token && !config.url?.includes('/login')) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  error => {
    return Promise.reject(error);
  }
);

// 添加响应拦截器（处理 token 过期等情况）
request.interceptors.response.use(
  response => response,
  error => {
    if (error.response && error.response.status === 401) {
      // token 过期或无效，清除本地存储并重定向到登录页
      localStorage.removeItem('token');
      ElMessage.error('登录已过期，请重新登录');
      router.push('/login');
    }
    return Promise.reject(error);
  }
);
export default request; 