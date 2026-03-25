import axios from 'axios';

export const AxiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_BE_URL || 'http://localhost:3002/v1',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default AxiosInstance;
