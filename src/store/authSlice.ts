import {createSlice, PayloadAction, createAsyncThunk} from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface UserData {
  id: string;
  name: string;
  phone: string;
}

interface AuthState {
  token: string | null;
  user: UserData | null;
  isAuthenticated: boolean;
  isRestoring: boolean;
}

const initialState: AuthState = {
  token: null,
  user: null,
  isAuthenticated: false,
  isRestoring: true,
};

export const restoreAuth = createAsyncThunk('auth/restore', async () => {
  const token = await AsyncStorage.getItem('auth_token');
  const userJson = await AsyncStorage.getItem('auth_user');
  if (token && userJson) {
    return {token, user: JSON.parse(userJson) as UserData};
  }
  return null;
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{token: string; user: UserData}>,
    ) => {
      state.token = action.payload.token;
      state.user = action.payload.user;
      state.isAuthenticated = true;
      AsyncStorage.setItem('auth_token', action.payload.token);
      AsyncStorage.setItem('auth_user', JSON.stringify(action.payload.user));
    },
    logout: state => {
      state.token = null;
      state.user = null;
      state.isAuthenticated = false;
      AsyncStorage.removeItem('auth_token');
      AsyncStorage.removeItem('auth_user');
    },
  },
  extraReducers: builder => {
    builder.addCase(restoreAuth.fulfilled, (state, action) => {
      if (action.payload) {
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.isAuthenticated = true;
      }
      state.isRestoring = false;
    });
    builder.addCase(restoreAuth.rejected, state => {
      state.isRestoring = false;
    });
  },
});

export const {setCredentials, logout} = authSlice.actions;
export default authSlice.reducer;
