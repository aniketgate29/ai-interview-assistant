import { configureStore } from '@reduxjs/toolkit';
import { persistStore, persistReducer, FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import candidateReducer from './candidateSlice';
import interviewReducer from './interviewSlice';

const persistConfig = {
  key: 'root',
  storage,
  whitelist: ['candidates', 'interview'],
};

const persistedCandidateReducer = persistReducer(persistConfig, candidateReducer);
const persistedInterviewReducer = persistReducer(persistConfig, interviewReducer);

export const store = configureStore({
  reducer: {
    candidates: persistedCandidateReducer,
    interview: persistedInterviewReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;