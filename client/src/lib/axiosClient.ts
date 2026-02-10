import axios from "axios";

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true, 
});

// Interceptor para manejar tokens (cuando esté listo)
axiosClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {

      // Refresh token para cuadno esté el aurh real
      console.log('Token expirado o no válido');
    }
    return Promise.reject(error);
  }
);

export default axiosClient;