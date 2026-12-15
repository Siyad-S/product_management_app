import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { User } from '@/types';

interface AuthState {
  user: User | null;
  hydrated: boolean;
}

const initialState: AuthState = {
  user: null,
  hydrated: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(state, action: PayloadAction<{ user: User }>) {
      state.user = action.payload.user;
      state.hydrated = true;
    },
    setUser(state, action: PayloadAction<User>) {
      state.user = action.payload;
      state.hydrated = true;
    },
    markHydrated(state) {
      state.hydrated = true;
    },
    logout(state) {
      state.user = null;
      state.hydrated = true;
    },
  },
});

export const { setCredentials, setUser, markHydrated, logout } =
  authSlice.actions;

export default authSlice.reducer;
