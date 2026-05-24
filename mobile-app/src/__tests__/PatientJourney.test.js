import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import TelemedicineScreen from '../screens/patient/TelemedicineScreen';
import { appointmentAPI } from '../services/api/appointment';
import { telemedicineAPI } from '../services/api/telemedicine';
import { doctorAPI } from '../services/api/doctor';
import { Linking, Alert } from 'react-native';

// Mock system services and modules
jest.mock('axios', () => ({
  create: jest.fn(() => ({
    interceptors: {
      request: { use: jest.fn() },
      response: { use: jest.fn() },
    },
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  })),
  defaults: {
    adapter: {},
  },
}));
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('expo-secure-store', () => ({
  setItemAsync: jest.fn(),
  getItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));
jest.mock('../services/api/appointment');
jest.mock('../services/api/telemedicine');
jest.mock('../services/api/doctor');

// Mock Alert & Linking
jest.spyOn(Alert, 'alert').mockImplementation(() => {});
jest.spyOn(Linking, 'openURL').mockImplementation(() => Promise.resolve());

// Mock Screen Shell to isolate component tree testing
jest.mock('../components/ScreenShell', () => {
  const { View, Text } = require('react-native');
  return ({ children, title }) => (
    <View testID="screen-shell">
      <Text>{title}</Text>
      {children}
    </View>
  );
});

// Mock App Card & App Button custom components
jest.mock('../components/ui/AppCard', () => {
  const { View } = require('react-native');
  return ({ children, style }) => <View style={style}>{children}</View>;
});
jest.mock('../components/ui/AppButton', () => {
  const { Pressable, Text } = require('react-native');
  return ({ title, onPress, disabled }) => (
    <Pressable onPress={onPress} disabled={disabled} testID={`btn-${title.replace(/\s+/g, '-').toLowerCase()}`}>
      <Text>{title}</Text>
    </Pressable>
  );
});

describe('HMS Mobile Patient Journey Telemedicine TDD Test Suite', () => {
  const mockAppointments = [
    {
      id: 101,
      doctorName: 'Gregory House',
      specialization: 'Diagnostics',
      appointmentDateTime: new Date(Date.now() + 86400000).toISOString(),
      isVideo: true,
      status: 'CONFIRMED',
    },
  ];

  const mockDoctors = {
    content: [
      {
        id: 201,
        user: { fullName: 'Allison Cameron' },
        specialization: 'Immunology',
        rating: 4.8,
        consultationsCount: 110,
      },
    ],
  };

  beforeEach(() => {
    jest.clearAllMocks();
    appointmentAPI.getMy.mockResolvedValue({ data: { data: mockAppointments } });
    doctorAPI.getAll.mockResolvedValue({ data: { data: mockDoctors } });
    telemedicineAPI.analyzeSymptoms.mockResolvedValue({
      data: { data: { recommendation: 'Consult a general physician within 24 hours.' } },
    });
  });

  test('Step 1: Renders Telemedicine Panel, Appointments, and Specialists', async () => {
    const { getByText, getByTestId } = render(<TelemedicineScreen navigation={{ navigate: jest.fn() }} />);

    await waitFor(() => {
      expect(getByText('Dr. Gregory House')).toBeTruthy();
      expect(getByText('Diagnostics')).toBeTruthy();
      expect(getByText('Dr. Allison Cameron')).toBeTruthy();
    });
  });

  test('Step 2: Joining WebRTC consultation room opens the generated video link securely', async () => {
    appointmentAPI.joinVideo.mockResolvedValue({
      data: { data: { videoMeetingLink: 'https://meet.jit.si/Curaflow-Consultation-uuid123' } },
    });

    const { getByTestId } = render(<TelemedicineScreen navigation={{ navigate: jest.fn() }} />);

    await waitFor(() => getByTestId('btn-join-call'));
    const joinBtn = getByTestId('btn-join-call');
    fireEvent.press(joinBtn);

    await waitFor(() => {
      expect(appointmentAPI.joinVideo).toHaveBeenCalledWith(101);
      expect(Linking.openURL).toHaveBeenCalledWith('https://meet.jit.si/Curaflow-Consultation-uuid123');
    });
  });

  test('Step 3: AI Symptom Triage modal gathers inputs and renders clinical response', async () => {
    const { getByText, getByPlaceholderText, getByTestId, queryByText } = render(
      <TelemedicineScreen navigation={{ navigate: jest.fn() }} />
    );

    // Click "Try Now" on the AI Symptom Checker card
    await waitFor(() => getByText('Try Now →'));
    fireEvent.press(getByText('Try Now →'));

    // Input symptoms
    const textInput = getByPlaceholderText(/e.g. I have a dry cough/);
    fireEvent.changeText(textInput, 'Heavy dry cough and running nose');

    // Trigger analysis
    const analyzeBtn = getByTestId('btn-analyze-symptoms');
    fireEvent.press(analyzeBtn);

    await waitFor(() => {
      expect(telemedicineAPI.analyzeSymptoms).toHaveBeenCalledWith('Heavy dry cough and running nose');
      expect(getByText('Consult a general physician within 24 hours.')).toBeTruthy();
    });
  });
});
