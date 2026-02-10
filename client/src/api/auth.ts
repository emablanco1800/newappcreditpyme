import axiosClient from "../lib/axiosClient";

export const registerUser = async (data: { email: string; password: string; name: string }) => {
  const res = await axiosClient.post("/auth/register", data);
  return res.data;
};

export const loginUser = async (data: { email: string; password: string }) => {
  const res = await axiosClient.post("/auth/login", data);
  return res.data;
};

export const verifyPin = async (data: { email: string; pin: string }) => {
  const res = await axiosClient.post("/auth/verify-pin", data);
  return res.data;
};

export const getProfile = async () => {
  const res = await axiosClient.get("/auth/verify");
  return res.data;
};

export const logoutUser = async () => {
  const res = await axiosClient.post("/auth/logout");
  return res.data;
};
