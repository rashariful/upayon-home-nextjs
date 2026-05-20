// src/services/authService.ts
import axiosInstance from '@/utils/axiosInstance';

export const authService = {
  // Register
  async register(payload: any) {
    const { data } = await axiosInstance.post('/auth/register', payload);
    return data.data || data;
  },

  // Login
  async login(email: string, password: string) {
    const { data } = await axiosInstance.post('/auth/login', { email, password });
    return data.data || data;
  },

  // Logout
  async logout() {
    try {
      await axiosInstance.post('/auth/logout');
    } catch (err) {
      console.error('Logout error:', err);
    }
  },

  // Get Current User
  async getMe() {
    const { data } = await axiosInstance.get('/auth/me');
    return data.data || data;
  },

  // Update Profile (with file upload)
  async updateProfile(formData: FormData) {
    const { data } = await axiosInstance.patch('/auth/update-profile', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return data.data || data;
  },

  // Change Password
  async changePassword(currentPassword: string, newPassword: string) {
    const { data } = await axiosInstance.patch('/auth/change-password', {
      currentPassword,
      newPassword,
    });
    return data.data || data;
  },

  // Forgot Password - Send reset link to email
  async forgotPassword(email: string) {
    const { data } = await axiosInstance.post('/auth/forgot-password', { email });
    return data.data || data;
  },

  // Reset Password - Set new password using token
  async resetPassword(token: string, newPassword: string) {
    const { data } = await axiosInstance.post('/auth/reset-password', {
      token,
      newPassword,
    });
    return data.data || data;
  },

  // Refresh Token
  async refreshToken() {
    const { data } = await axiosInstance.post('/auth/refresh-token');
    return data.data || data;
  },

  // Get Devices
  async getDevices() {
    const { data } = await axiosInstance.get('/auth/devices');
    return data.data || data;
  },

  // Remove Device
  async removeDevice(deviceId: string) {
    const { data } = await axiosInstance.delete(`/auth/device/${deviceId}`);
    return data.data || data;
  },
};



// // src/services/authService.ts
// import axiosInstance from '@/utils/axiosInstance';

// export const authService = {
//   // Register
//   async register(payload: any) {
//     const { data } = await axiosInstance.post('/auth/register', payload);
//     return data.data || data;
//   },

//   // Login
//   async login(email: string, password: string) {
//     const { data } = await axiosInstance.post('/auth/login', { email, password });
//     return data.data || data;   // এখানে accessToken এবং user আসবে
//   },

//   // Logout
//   async logout() {
//     try {
//       await axiosInstance.post('/auth/logout');
//     } catch (err) {
//       console.error('Logout error:', err);
//     }
//   },

//   // Get Current User
//   async getMe() {
//     const { data } = await axiosInstance.get('/auth/me');
//     return data.data || data;
//   },

//   // Update Profile (with file upload)
//   async updateProfile(formData: FormData) {
//     const { data } = await axiosInstance.patch('/auth/update-profile', formData, {
//       headers: {
//         'Content-Type': 'multipart/form-data',
//       },
//     });
//     return data.data || data;
//   },

//   // Change Password
//   async changePassword(currentPassword: string, newPassword: string) {
//     const { data } = await axiosInstance.patch('/auth/change-password', {
//       currentPassword,
//       newPassword,
//     });
//     return data.data || data;
//   },

//   // Refresh Token
//   async refreshToken() {
//     const { data } = await axiosInstance.post('/auth/refresh-token');
//     return data.data || data;
//   },

//   // Get Devices
//   async getDevices() {
//     const { data } = await axiosInstance.get('/auth/devices');
//     return data.data || data;
//   },

//   // Remove Device
//   async removeDevice(deviceId: string) {
//     const { data } = await axiosInstance.delete(`/auth/device/${deviceId}`);
//     return data.data || data;
//   },
// };