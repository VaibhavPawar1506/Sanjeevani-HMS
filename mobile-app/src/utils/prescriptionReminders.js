const DEFAULT_TIMES = ['09:00 AM'];

const FREQUENCY_RULES = [
  { pattern: /four times daily|4 times daily|every 6 hours/i, times: ['06:00 AM', '12:00 PM', '06:00 PM', '12:00 AM'], label: '4 times daily' },
  { pattern: /thrice daily|three times daily|3 times daily/i, times: ['08:00 AM', '02:00 PM', '08:00 PM'], label: '3 times daily' },
  { pattern: /twice daily|two times daily|2 times daily|morning and evening/i, times: ['08:00 AM', '08:00 PM'], label: '2 times daily' },
  { pattern: /once daily|once a day|daily/i, times: ['09:00 AM'], label: 'Once daily' },
  { pattern: /at night|bedtime/i, times: ['09:00 PM'], label: 'Night dose' },
  { pattern: /every morning|morning/i, times: ['08:00 AM'], label: 'Morning dose' }
];

const STOP_WORDS = ['after', 'before', 'for', 'with', 'and', 'then', 'if', 'when', 'as'];

const cleanupMedicineName = (segment) => {
  const normalized = segment
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\b\d+\s?(mg|ml|mcg|g)\b/gi, ' ')
    .replace(/\b(tablet|tablets|capsule|capsules|syrup|drops|ointment|gel|shot|injection|powder|sachet|vial)\b/gi, ' ')
    .replace(/[^\w\s+.-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!normalized) return null;

  const words = normalized.split(' ').filter(Boolean);
  const clipped = [];
  for (const word of words) {
    if (STOP_WORDS.includes(word.toLowerCase())) break;
    clipped.push(word);
    if (clipped.length >= 4) break;
  }

  return clipped.join(' ').trim() || null;
};

const getDurationLabel = (text) => {
  const match = text.match(/for\s+(\d+)\s+(day|days|week|weeks|month|months)/i);
  if (!match) return 'Follow prescription';
  return `${match[1]} ${match[2]}`;
};

const getMealHint = (text) => {
  if (/after food|after meals|after meal/i.test(text)) return 'After food';
  if (/before food|before meals|before meal/i.test(text)) return 'Before food';
  if (/with food/i.test(text)) return 'With food';
  return 'As prescribed';
};

const getFrequencyInfo = (text) => {
  const match = FREQUENCY_RULES.find((rule) => rule.pattern.test(text));
  if (!match) {
    return { times: DEFAULT_TIMES, label: 'Once daily' };
  }
  return { times: match.times, label: match.label };
};

const extractMedicineName = (segment) => {
  const candidates = segment
    .split(/\band\b|,/i)
    .map((part) => cleanupMedicineName(part))
    .filter(Boolean);

  return candidates[0] || null;
};

const buildReminder = (report, segment, index) => {
  const medicineName = extractMedicineName(segment);
  if (!medicineName) return null;

  const frequency = getFrequencyInfo(segment);
  return {
    id: `${report.id || 'report'}-reminder-${index}`,
    medicineName,
    times: frequency.times,
    frequencyLabel: frequency.label,
    mealHint: getMealHint(segment),
    durationLabel: getDurationLabel(segment),
    diagnosis: report.diagnosis || 'Prescription',
    doctorName: report.doctorName || 'Doctor',
    hospitalName: report.hospitalName || 'Hospital',
    recordDate: report.recordDate,
    prescriptionText: report.prescription || ''
  };
};

export const extractMedicationReminders = (reports = []) => {
  const reminders = [];

  reports.forEach((report) => {
    if (!report?.prescription) return;

    const segments = report.prescription
      .split(/\n|[.;]/)
      .map((segment) => segment.trim())
      .filter(Boolean);

    segments.forEach((segment, index) => {
      const reminder = buildReminder(report, segment, index);
      if (reminder) {
        reminders.push(reminder);
      }
    });
  });

  return reminders;
};
