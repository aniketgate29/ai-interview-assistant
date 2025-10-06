export interface Candidate {
  id: string;
  name: string;
  email: string;
  phone: string;
  resumeFile?: File;
  resumeText: string;
  score: number;
  summary: string;
  status: 'pending' | 'in-progress' | 'completed';
  currentQuestion: number;
  startTime?: number;
  endTime?: number;
  paused: boolean;
  interviewDuration?: number;
}

export interface Question {
  id: string;
  text: string;
  type: 'easy' | 'medium' | 'hard';
  timeLimit: number;
  answer?: string;
  score?: number;
  feedback?: string;
}

export interface Interview {
  candidateId: string;
  questions: Question[];
  currentQuestionIndex: number;
  isCompleted: boolean;
  startTime: number;
  endTime?: number;
  totalScore?: number;
  summary?: string;
}

export interface ChatMessage {
  id: string;
  type: 'user' | 'ai' | 'system';
  content: string;
  timestamp: number;
  questionId?: string;
}