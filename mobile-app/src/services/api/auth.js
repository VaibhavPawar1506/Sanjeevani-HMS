import api from '../api';

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  socialLogin: (data) => api.post('/auth/social-login', data),
  register: (data) => api.post('/auth/register', data),
  requestRegistrationOtp: (data) => api.post('/auth/register/request-otp', data),
  verifyRegistrationOtp: (data) => api.post('/auth/register/verify-otp', data),
  resendRegistrationOtp: (data) => api.post('/auth/register/resend-otp', data),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  resetPassword: (data) => api.post('/auth/reset-password', data),
};
