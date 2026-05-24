import { getAppointmentBookingErrors } from '../validation';

describe('getAppointmentBookingErrors', () => {
  test('should return errors when required fields are missing', () => {
    const errors = getAppointmentBookingErrors({});
    expect(errors.doctorId).toBe('Please select a doctor.');
    expect(errors.appointmentDateTime).toBe('Appointment date and time is required.');
    expect(errors.reason).toBe('Reason for appointment is required.');
  });

  test('should return error when appointment date is in the past', () => {
    const pastDate = new Date();
    pastDate.setHours(pastDate.getHours() - 2); // 2 hours in the past
    
    const errors = getAppointmentBookingErrors({
      doctorId: 1,
      appointmentDateTime: pastDate.toISOString(),
      reason: 'Regular medical checkup'
    });
    
    expect(errors.appointmentDateTime).toBe('Appointment must be scheduled for a future date and time.');
  });

  test('should return error when reason is too short', () => {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 1); // tomorrow
    
    const errors = getAppointmentBookingErrors({
      doctorId: 1,
      appointmentDateTime: futureDate.toISOString(),
      reason: 'Flu' // too short, needs to be at least 5 chars
    });
    
    expect(errors.reason).toBe('Please describe your symptoms or reason in at least 5 characters.');
  });

  test('should return empty object when all inputs are valid', () => {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 1);
    
    const errors = getAppointmentBookingErrors({
      doctorId: 1,
      appointmentDateTime: futureDate.toISOString(),
      reason: 'Regular consultation and health advice',
      isVideo: true
    });
    
    expect(errors).toEqual({});
  });
});
