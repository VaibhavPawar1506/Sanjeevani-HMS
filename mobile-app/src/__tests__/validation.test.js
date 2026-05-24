import {
  getAppointmentBookingErrors,
  getLoginErrors,
  getOtpError,
  getPasswordError,
  getPhoneError,
  getRegisterErrors,
  normalizeEmail,
  normalizePhone,
} from '../utils/validation'

describe('mobile validation rules', () => {
  test('normalizes email and phone input before API submission', () => {
    expect(normalizeEmail(' Patient@Example.COM ')).toBe('patient@example.com')
    expect(normalizePhone(' +91 98765-43210 ')).toBe('+919876543210')
  })

  test('login accepts either valid email or sufficiently long mobile number', () => {
    expect(getLoginErrors({ email: 'patient@example.com', password: 'secret1' })).toEqual({})
    expect(getLoginErrors({ email: '9876543210', password: 'secret1' })).toEqual({})
    expect(getLoginErrors({ email: 'bad@email', password: '123' })).toEqual({
      email: 'Enter a valid email address.',
      password: 'Password must be at least 6 characters.',
    })
  })

  test('registration enforces identity, contact, password, and consent requirements', () => {
    expect(getRegisterErrors({
      username: 'A',
      email: 'not-an-email',
      mobileNumber: '123',
      password: 'short',
    }, false)).toEqual({
      username: 'Enter the patient name as it should appear on records.',
      email: 'Enter a valid email address.',
      mobileNumber: 'Enter a valid mobile number.',
      password: 'Use at least 8 characters for better security.',
      agreeTerms: 'Please accept the terms to create your account.',
    })
  })

  test('otp, phone, and password validators reject malformed security inputs', () => {
    expect(getOtpError('12a456')).toBe('Enter the 6-digit code exactly as received.')
    expect(getOtpError('123456')).toBe('')
    expect(getPhoneError('999')).toBe('Enter a valid mobile number.')
    expect(getPasswordError('1234567')).toBe('Password must be at least 8 characters.')
  })

  test('appointment booking requires doctor, future time, and clinical reason', () => {
    const past = new Date(Date.now() - 60_000).toISOString()
    const future = new Date(Date.now() + 60_000).toISOString()

    expect(getAppointmentBookingErrors({
      doctorId: null,
      appointmentDateTime: past,
      reason: 'flu',
    })).toEqual({
      doctorId: 'Please select a doctor.',
      appointmentDateTime: 'Appointment must be scheduled for a future date and time.',
      reason: 'Please describe your symptoms or reason in at least 5 characters.',
    })

    expect(getAppointmentBookingErrors({
      doctorId: 9,
      appointmentDateTime: future,
      reason: 'Fever and chest congestion',
    })).toEqual({})
  })
})
