/**
 * MSW (Mock Service Worker) Handlers
 * Mock API responses for testing
 */
import { http, HttpResponse } from 'msw'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'

export const handlers = [
  // Auth endpoints
  http.post(`${API_BASE}/auth/login`, () => {
    return HttpResponse.json({
      token: 'mock-jwt-token',
      user: {
        id: 1,
        email: 'test@example.com',
        fullName: 'Test User',
        role: 'DOCTOR',
      },
    })
  }),

  http.post(`${API_BASE}/auth/logout`, () => {
    return HttpResponse.json({ message: 'Logged out successfully' })
  }),

  // User endpoints
  http.get(`${API_BASE}/users/profile`, () => {
    return HttpResponse.json({
      id: 1,
      email: 'test@example.com',
      fullName: 'Test User',
      phone: '+1234567890',
      role: 'DOCTOR',
    })
  }),

  http.put(`${API_BASE}/users/profile`, async ({ request }) => {
    const body = await request.json()
    return HttpResponse.json({
      ...body,
      id: 1,
    })
  }),

  // Appointments
  http.get(`${API_BASE}/appointments`, () => {
    return HttpResponse.json({
      content: [
        {
          id: 1,
          patientName: 'John Doe',
          doctorName: 'Dr. Smith',
          date: '2026-05-23',
          time: '10:00',
          status: 'SCHEDULED',
        },
      ],
      totalPages: 1,
      totalElements: 1,
    })
  }),

  // Patients
  http.get(`${API_BASE}/patients`, () => {
    return HttpResponse.json({
      content: [
        {
          id: 1,
          fullName: 'Jane Doe',
          email: 'jane@example.com',
          phone: '+1234567890',
          dateOfBirth: '1990-01-01',
        },
      ],
      totalPages: 1,
      totalElements: 1,
    })
  }),

  // Notifications
  http.get(`${API_BASE}/notifications`, () => {
    return HttpResponse.json([
      {
        id: 1,
        title: 'New Appointment',
        message: 'You have a new appointment scheduled',
        createdAt: '2026-05-22T10:00:00Z',
        read: false,
      },
    ])
  }),

  http.put(`${API_BASE}/notifications/:id/read`, () => {
    return HttpResponse.json({ success: true })
  }),

  // Error simulation
  http.get(`${API_BASE}/error`, () => {
    return HttpResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    )
  }),
]
