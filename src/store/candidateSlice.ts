import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Candidate, ChatMessage } from '../types';

interface CandidatesState {
  candidates: Candidate[];
  currentCandidateId: string | null;
  chatMessages: { [candidateId: string]: ChatMessage[] };
}

const initialState: CandidatesState = {
  candidates: [],
  currentCandidateId: null,
  chatMessages: {},
};

const candidateSlice = createSlice({
  name: 'candidates',
  initialState,
  reducers: {
    addCandidate: (state, action: PayloadAction<Candidate>) => {
      state.candidates.push(action.payload);
      state.currentCandidateId = action.payload.id;
      state.chatMessages[action.payload.id] = [];
    },
    updateCandidate: (state, action: PayloadAction<Partial<Candidate> & { id: string }>) => {
      const candidate = state.candidates.find(c => c.id === action.payload.id);
      if (candidate) {
        if (action.payload.endTime && candidate.startTime) {
          const duration = Math.round((action.payload.endTime - candidate.startTime) / (1000 * 60));
          action.payload.interviewDuration = duration;
        }
        Object.assign(candidate, action.payload);
      }
    },
    setCurrentCandidate: (state, action: PayloadAction<string>) => {
      state.currentCandidateId = action.payload;
    },
    addChatMessage: (state, action: PayloadAction<{ candidateId: string; message: ChatMessage }>) => {
      const { candidateId, message } = action.payload;
      if (!state.chatMessages[candidateId]) {
        state.chatMessages[candidateId] = [];
      }
      state.chatMessages[candidateId].push(message);
    },
    clearCurrentCandidate: (state) => {
      state.currentCandidateId = null;
    },
    resetCandidates: (state) => {
      state.candidates = [];
      state.currentCandidateId = null;
      state.chatMessages = {};
    },
  },
});

export const {
  addCandidate,
  updateCandidate,
  setCurrentCandidate,
  addChatMessage,
  clearCurrentCandidate,
  resetCandidates,
} = candidateSlice.actions;
export default candidateSlice.reducer;