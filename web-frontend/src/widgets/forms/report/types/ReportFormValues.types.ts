


export type ReportKey = 'SPAM' | 'INSULT' | 'VIOLENCE' | 'ADULT' | 'FAKE' | 'OTHER';


export interface ReportFormValues {
  // Айди нарушителя
  accused_id: number;
  // Причина
  complaint_type: ReportKey;
  // Описание
  description: string
}
