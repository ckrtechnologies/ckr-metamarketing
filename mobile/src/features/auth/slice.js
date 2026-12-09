import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  user: null,
  org: null,
  isAuthenticated: false,
  hydrating: true,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(state, action) {
      state.user = action.payload.user || null;
      state.org = action.payload.org || null;
      state.isAuthenticated = Boolean(action.payload.user);
      state.hydrating = false;
    },
    clearSession(state) {
      state.user = null;
      state.org = null;
      state.isAuthenticated = false;
      state.hydrating = false;
    },
    setHydrated(state) {
      state.hydrating = false;
    },
  },
});

export const { setCredentials, clearSession, setHydrated } = authSlice.actions;
export default authSlice.reducer;
