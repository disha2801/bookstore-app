import { useAppDispatch, useAppSelector } from '../store/hooks';
import { loginSuccess, logout as logoutAction } from '../store/authSlice';

export function useAuth() {
	const dispatch = useAppDispatch();
	const user = useAppSelector(state => state.auth.user);

	const login = data => {
		dispatch(loginSuccess(data));
	};

	const logout = () => {
		dispatch(logoutAction());
	};

	const isAdmin = () => user?.role === 'ADMIN';

	return { user, login, logout, isAdmin };
}
