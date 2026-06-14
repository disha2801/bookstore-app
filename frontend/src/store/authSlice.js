import { createSlice } from '@reduxjs/toolkit';

const initialState = {
	user: (() => {
		const stored = localStorage.getItem('user');
		return stored ? JSON.parse(stored) : null;
	})(),
	token: localStorage.getItem('token')
};

const authSlice = createSlice({
	name: 'auth',
	initialState,
	reducers: {
		loginSuccess(state, action) {
			state.user = { username: action.payload.username, role: action.payload.role };
			state.token = action.payload.token;
			localStorage.setItem('token', action.payload.token);
			localStorage.setItem('user', JSON.stringify({ username: action.payload.username, role: action.payload.role }));
		},
		logout(state) {
			state.user = null;
			state.token = null;
			localStorage.removeItem('token');
			localStorage.removeItem('user');
		}
	}
});

export const { loginSuccess, logout } = authSlice.actions;
export default authSlice.reducer;
