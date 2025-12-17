// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export interface Notiz {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    titel?: string;
    inhalt?: string;
    datum?: string; // Format: YYYY-MM-DD oder ISO String
    wichtig?: boolean;
  };
}

export const APP_IDS = {
  NOTIZ: '6942ce095baf4e5625346fc5',
} as const;

// Helper Types for creating new records
export type CreateNotiz = Notiz['fields'];