// Roles matching backend enum: com.healthcare.management_system.enums.Role
export const USER_ROLES = {
  PATIENT: 'PATIENT',
  RECEPTIONIST: 'RECEPTIONIST',
  NURSE: 'NURSE',
  WARD_BOY: 'WARD_BOY',
  DOCTOR: 'DOCTOR',
  SURGEON: 'SURGEON',
  LAB_TECHNICIAN: 'LAB_TECHNICIAN',
  PHARMACIST: 'PHARMACIST',
  ADMIN: 'ADMIN',
  HOSPITAL_ADMIN: 'HOSPITAL_ADMIN',
}

export const ROLE_LABELS = {
  PATIENT: 'Patient',
  RECEPTIONIST: 'Receptionist',
  NURSE: 'Nurse',
  WARD_BOY: 'Ward Boy',
  DOCTOR: 'Doctor',
  SURGEON: 'Surgeon',
  LAB_TECHNICIAN: 'Lab Technician',
  PHARMACIST: 'Pharmacist',
  ADMIN: 'Hospital Admin',
  HOSPITAL_ADMIN: 'Hospital Admin',
}

export const ROLE_COLORS = {
  ADMIN: 'blue',
  HOSPITAL_ADMIN: 'blue',
  DOCTOR: 'green',
  SURGEON: 'emerald',
  NURSE: 'rose',
  WARD_BOY: 'amber',
  RECEPTIONIST: 'purple',
  LAB_TECHNICIAN: 'cyan',
  PHARMACIST: 'orange',
  PATIENT: 'slate',
}

export const APPOINTMENT_STATUS = {
  BOOKED: 'BOOKED',
  CONFIRMED: 'CONFIRMED',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
}

export const APPOINTMENT_PRIORITY = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
}

export const BILL_STATUS = {
  PENDING: 'PENDING',
  PAID: 'PAID',
}

export const BED_STATUS = {
  AVAILABLE: 'AVAILABLE',
  OCCUPIED: 'OCCUPIED',
  MAINTENANCE: 'MAINTENANCE',
}

export const WARD_TYPE = {
  GENERAL: 'GENERAL',
  ICU: 'ICU',
  PRIVATE: 'PRIVATE',
}

export const ADMISSION_STATUS = {
  ADMITTED: 'ADMITTED',
  DISCHARGED: 'DISCHARGED',
}

export const LAB_TEST_STATUS = {
  REQUESTED: 'REQUESTED',
  SCHEDULED: 'SCHEDULED',
  SAMPLE_COLLECTED: 'SAMPLE_COLLECTED',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
}

export const STANDARD_LAB_TESTS = [
  'Blood Count (CBC)',
  'Blood Sugar (Fasting)',
  'Blood Sugar (PP)',
  'HbA1c',
  'Lipid Profile',
  'Liver Function Test (LFT)',
  'Kidney Function Test (KFT)',
  'Thyroid Panel (T3, T4, TSH)',
  'Urine Routine',
  'Urinalysis',
  'X-Ray Chest',
  'X-Ray Abdomen',
  'ECG',
  'Echocardiography',
  'Ultrasound Abdomen',
  'CT Scan',
  'MRI Brain',
  'Blood Culture',
  'ESR',
  'CRP (C-Reactive Protein)',
  'Vitamin D',
  'Vitamin B12',
  'Iron Studies',
  'Coagulation Profile (PT/INR)',
  'Electrolytes Panel',
  'HIV Test',
  'Hepatitis B (HBsAg)',
  'Hepatitis C (Anti-HCV)',
  'Dengue NS1 Antigen',
  'Malaria Smear',
  'Widal Test',
  'Sputum AFB',
]

export const GENDER = {
  MALE: 'MALE',
  FEMALE: 'FEMALE',
  OTHER: 'OTHER',
}

export const API_ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network connection error. Please try again.',
  UNAUTHORIZED: 'Invalid credentials. Please try again.',
  FORBIDDEN: 'You do not have permission to access this resource.',
  NOT_FOUND: 'Resource not found.',
  SERVER_ERROR: 'Server error. Please try again later.',
  VALIDATION_ERROR: 'Please check your input and try again.',
}

// Status badge color mappings for UI
export const STATUS_BADGE = {
  BOOKED: 'bg-blue-50 text-blue-700',
  CONFIRMED: 'bg-indigo-50 text-indigo-700',
  COMPLETED: 'bg-emerald-50 text-emerald-700',
  CANCELLED: 'bg-red-50 text-red-700',
  PENDING: 'bg-amber-50 text-amber-700',
  PAID: 'bg-emerald-50 text-emerald-700',
  ADMITTED: 'bg-orange-50 text-orange-700',
  DISCHARGED: 'bg-teal-50 text-teal-700',
  AVAILABLE: 'bg-emerald-50 text-emerald-700',
  OCCUPIED: 'bg-red-50 text-red-700',
  MAINTENANCE: 'bg-slate-100 text-slate-600',
  REQUESTED: 'bg-blue-50 text-blue-700',
  SCHEDULED: 'bg-cyan-50 text-cyan-700',
  SAMPLE_COLLECTED: 'bg-violet-50 text-violet-700',
  IN_PROGRESS: 'bg-amber-50 text-amber-700',
  // Priority levels
  LOW: 'bg-slate-100 text-slate-600',
  MEDIUM: 'bg-amber-50 text-amber-700',
  HIGH: 'bg-red-50 text-red-700',
}
