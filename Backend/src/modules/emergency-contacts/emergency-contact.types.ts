export const EMERGENCY_CONTACT_TYPES = [
  'hospital',
  'police',
  'tourist_hotline',
  'embassy',
  'other',
  'ambulance',
] as const;

export type EmergencyContactType =
  (typeof EMERGENCY_CONTACT_TYPES)[number];
