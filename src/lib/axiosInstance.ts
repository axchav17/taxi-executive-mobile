import axios from 'axios';
import { API_URL } from '@env';

const url = API_URL || 'http://10.0.2.2:3000/';

console.log(url);

const axiosInstance = axios.create({
  baseURL: url,
});

export default axiosInstance;
