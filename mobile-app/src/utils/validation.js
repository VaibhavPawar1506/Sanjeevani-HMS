const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const asString = (value) => (typeof value === 'string' ? value : '');

export const normalizeEmail = (value = '') => asString(value).trim().toLowerCase();

export const normalizePhone = (value = '') => asString(value).replace(/[^\d+]/g, '');

export const getLoginErrors = ({ email, password }) => {
  const errors = {};
  const input = asString(email).trim();

  if (!input) {
    errors.email = 'Mobile number or Email is required.';
  } else if (input.includes('@')) {
    if (!emailRegex.test(input.toLowerCase())) {
      errors.email = 'Enter a valid email address.';
    }
  } else {
    // Treat as phone number
    const normalizedPhone = input.replace(/[^\d+]/g, '');
    if (normalizedPhone.replace('+', '').length < 10) {
      errors.email = 'Enter a valid mobile number or email.';
    }
  }

  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  return errors;
};

export const getRegisterErrors = ({ username, email, mobileNumber, password }, agreeTerms) => {
  const errors = {};
  const normalizedEmail = normalizeEmail(email);
  const normalizedPhone = normalizePhone(mobileNumber);

  const normalizedUsername = asString(username).trim();

  if (!normalizedUsername) {
    errors.username = 'Full name is required.';
  } else if (normalizedUsername.length < 2) {
    errors.username = 'Enter the patient name as it should appear on records.';
  }

  if (!normalizedEmail) {
    errors.email = 'Email is required.';
  } else if (!emailRegex.test(normalizedEmail)) {
    errors.email = 'Enter a valid email address.';
  }

  if (!normalizedPhone) {
    errors.mobileNumber = 'Mobile number is required.';
  } else if (normalizedPhone.replace('+', '').length < 10) {
    errors.mobileNumber = 'Enter a valid mobile number.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < 8) {
    errors.password = 'Use at least 8 characters for better security.';
  }

  if (!agreeTerms) {
    errors.agreeTerms = 'Please accept the terms to create your account.';
  }

  return errors;
};

export const getOtpError = (otp = '') => {
  const normalizedOtp = asString(otp).trim();

  if (!normalizedOtp) {
    return 'Verification code is required.';
  }
  if (!/^\d{6}$/.test(normalizedOtp)) {
    return 'Enter the 6-digit code exactly as received.';
  }
  return '';
};

export const getPhoneError = (phone = '') => {
  const normalizedPhone = normalizePhone(phone);
  if (!normalizedPhone) {
    return 'Mobile number is required.';
  }
  if (normalizedPhone.replace('+', '').length < 10) {
    return 'Enter a valid mobile number.';
  }
  return '';
};

export const getPasswordError = (password = '') => {
  if (!password) {
    return 'Password is required.';
  }
  if (password.length < 8) {
    return 'Password must be at least 8 characters.';
  }
  return '';
};

export const getAppointmentBookingErrors = ({ doctorId, appointmentDateTime, reason }) => {
  const errors = {};

  if (!doctorId) {
    errors.doctorId = 'Please select a doctor.';
  }

  if (!appointmentDateTime) {
    errors.appointmentDateTime = 'Appointment date and time is required.';
  } else {
    const apptDate = new Date(appointmentDateTime);
    if (apptDate <= new Date()) {
      errors.appointmentDateTime = 'Appointment must be scheduled for a future date and time.';
    }
  }

  const trimmedReason = asString(reason).trim();
  if (!trimmedReason) {
    errors.reason = 'Reason for appointment is required.';
  } else if (trimmedReason.length < 5) {
    errors.reason = 'Please describe your symptoms or reason in at least 5 characters.';
  }

  return errors;
};
