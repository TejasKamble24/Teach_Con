
export enum ContentType {
  SESSION_PLAN = 'Session Plan',
  SESSION_NOTES = 'Session Notes',
  QUESTION_PAPER = 'Question Paper'
}

export enum DifficultyLevel {
  EASY = 'Easy',
  MEDIUM = 'Medium',
  HARD = 'Hard',
  MIXED = 'Mixed'
}

export enum QuestionType {
  MCQ = 'MCQ',
  SHORT_ANSWER = 'Short Answer',
  LONG_ANSWER = 'Long Answer',
  MIXED = 'Mixed'
}

export enum UserRole {
  ADMIN = 'Admin',
  TEACHER = 'Teacher',
  STUDENT = 'Student'
}

export interface UsageEvent {
  teacherName: string;
  contentType: ContentType;
  topic: string;
  timestamp: string;
}

export interface ViewEvent {
  contentType: ContentType;
  topic: string;
  timestamp: string;
}

export interface AcademicInput {
  contentType: ContentType;
  teacherName: string;
  teacherContact: string;
  subject: string;
  grade: string;
  chapter: string;
  logo?: string;
  fileContent?: {
    data: string;
    mimeType: string;
    fileName: string;
  };
  link?: string;
  difficulty?: DifficultyLevel;
  questionTypes?: QuestionType;
  duration?: string;
}

export interface ProprietaryFile {
  type: 'SESSION_NOTES' | 'QUESTION_PAPER' | 'SESSION_PLAN';
  metadata: {
    teacherName: string;
    subject: string;
    grade: string;
    topic: string;
    createdAt: string;
    logo?: string;
    sourceLink?: string;
    sourceFile?: string;
    isPublished?: boolean;
  };
  content: string;
  groundingSources?: Array<{ title: string; uri: string }>;
  version: string;
}
