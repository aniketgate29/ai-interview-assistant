import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Interview, Question } from '../types';

interface InterviewState {
  currentInterview: Interview | null;
  isInterviewInProgress: boolean;
  timer: number;
  isTimerRunning: boolean;
}

const initialState: InterviewState = {
  currentInterview: null,
  isInterviewInProgress: false,
  timer: 0,
  isTimerRunning: false,
};

const interviewSlice = createSlice({
  name: 'interview',
  initialState,
  reducers: {
    startInterview: (state, action: PayloadAction<Interview>) => {
      state.currentInterview = {
        ...action.payload,
        startTime: Date.now(),
      };
      state.isInterviewInProgress = true;
    },
    nextQuestion: (state) => {
      if (state.currentInterview) {
        state.currentInterview.currentQuestionIndex += 1;
      }
    },
    answerQuestion: (state, action: PayloadAction<{ questionId: string; answer: string; score?: number; feedback?: string }>) => {
      if (state.currentInterview) {
        const questionIndex = state.currentInterview.questions.findIndex(
          q => q.id === action.payload.questionId
        );
        if (questionIndex !== -1) {
          state.currentInterview.questions[questionIndex] = {
            ...state.currentInterview.questions[questionIndex],
            answer: action.payload.answer,
            score: action.payload.score,
            feedback: action.payload.feedback,
          };
        }
      }
    },
    setTimer: (state, action: PayloadAction<number>) => {
      state.timer = action.payload;
    },
    startTimer: (state) => {
      state.isTimerRunning = true;
    },
    stopTimer: (state) => {
      state.isTimerRunning = false;
    },
    completeInterview: (state) => {
      if (state.currentInterview) {
        state.currentInterview.endTime = Date.now();
        state.currentInterview.isCompleted = true;
        
        // Calculate total score
        const scores = state.currentInterview.questions
          .map(q => q.score || 0)
          .filter(score => score > 0);
        
        if (scores.length > 0) {
          state.currentInterview.totalScore = scores.reduce((a, b) => a + b, 0) / scores.length;
        }
      }
      state.isInterviewInProgress = false;
      state.timer = 0;
      state.isTimerRunning = false;
    },
    pauseInterview: (state) => {
      state.isTimerRunning = false;
    },
    resumeInterview: (state) => {
      state.isTimerRunning = true;
    },
    updateQuestionScore: (state, action: PayloadAction<{ questionId: string; score: number; feedback: string }>) => {
      if (state.currentInterview) {
        const questionIndex = state.currentInterview.questions.findIndex(
          q => q.id === action.payload.questionId
        );
        if (questionIndex !== -1) {
          state.currentInterview.questions[questionIndex] = {
            ...state.currentInterview.questions[questionIndex],
            score: action.payload.score,
            feedback: action.payload.feedback,
          };
        }
      }
    },
    resetInterview: (state) => {
      state.currentInterview = null;
      state.isInterviewInProgress = false;
      state.timer = 0;
      state.isTimerRunning = false;
    },
    updateInterviewSummary: (state, action: PayloadAction<{ summary: string }>) => {
      if (state.currentInterview) {
        state.currentInterview.summary = action.payload.summary;
      }
    },
  },
});

export const {
  startInterview,
  nextQuestion,
  answerQuestion,
  setTimer,
  startTimer,
  stopTimer,
  completeInterview,
  pauseInterview,
  resumeInterview,
  updateQuestionScore,
  resetInterview,
  updateInterviewSummary,
} = interviewSlice.actions;
export default interviewSlice.reducer;