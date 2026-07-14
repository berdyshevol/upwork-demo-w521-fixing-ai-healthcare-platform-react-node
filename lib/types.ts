export type UrgencyLevel = "Low" | "Medium" | "High" | "Emergency";

export type TriageResult = {
  urgencyLevel: UrgencyLevel;
  category: string;
  recommendation: string;
};

export type Submission = {
  id: string;
  symptoms: string;
  urgencyLevel: UrgencyLevel;
  category: string;
  recommendation: string;
  createdAt: string; // ISO
};
