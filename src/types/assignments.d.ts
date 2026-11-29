export type AssignmentType = "assignment" | "quiz";
export type AssignmentStatus = "draft" | "published";

export interface AssignmentQuestionDraft {
  question_text: string;
  question_type: "multiple_choice" | "essay";
  options: string[];
  correct_option: number | null;
  points: number;
}

export interface TeacherAssignmentPayload {
  class_id: number | string;
  title: string;
  type: AssignmentType;
  description: string;
  due_date: string | null;
  max_score: number;
  status: AssignmentStatus;
  questions: AssignmentQuestionDraft[];
}
