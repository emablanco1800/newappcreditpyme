import axiosClient from "../lib/axiosClient";

export const userService = {
  updateUser: async (id: string, data: any) => {
    const response = await axiosClient.patch(`/users/${id}`, data);
    console.log("Update User Response:", response.data);
    return response.data;
  },

  getUserByEmail: async (email: string) => {
    const response = await axiosClient.get(`/users/email/${email}`);
    return response.data;
  },

  getUserData: async (id: string) => {
    const res = await axiosClient.get(`/users/${id}`);
    return res.data;
  },
};

