import { authAPI } from './api/auth';
import { unwrapApiData } from './api';

const authService = {
  async requestPatientRegistrationOtp({ username, email, mobileNumber, password }) {
    const response = await authAPI.requestRegistrationOtp({
      fullName: username,
      email,
      phone: mobileNumber,
      password
    });

    return unwrapApiData(response, {});
  },

  async verifyPatientRegistrationOtp({ challengeId, otp }) {
    const response = await authAPI.verifyRegistrationOtp({ challengeId, otp });
    return unwrapApiData(response, {});
  },

  async resendRegistrationOtp({ challengeId, channel }) {
    const response = await authAPI.resendRegistrationOtp({ challengeId, channel });
    return unwrapApiData(response, {});
  }
};

export default authService;
