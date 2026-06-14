import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { login as loginApi } from '../api/auth';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
	const [username, setUsername] = useState('');
	const [password, setPassword] = useState('');
	const [errors, setErrors] = useState({});
	const [loading, setLoading] = useState(false);
	const { login } = useAuth();
	const navigate = useNavigate();

	const validate = () => {
		const newErrors = {};
		if (!username.trim()) newErrors.username = 'Username is required';
		if (!password.trim()) newErrors.password = 'Password is required';
		else if (password.length < 4) newErrors.password = 'Password must be at least 4 characters';
		setErrors(newErrors);
		return Object.keys(newErrors).length === 0;
	};

	const handleSubmit = async e => {
		e.preventDefault();
		if (!validate()) return;

		setLoading(true);
		try {
			const data = await loginApi({ username, password });
			login(data);
			toast.success(`Welcome back, ${data.username}!`);
			navigate('/books');
		} catch (err) {
			const msg = err.response?.data?.message || 'Login failed. Check your credentials.';
			toast.error(msg, { toastId: Date.now() });
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="min-vh-100 d-flex align-items-center justify-content-center bg-light">
			<div className="card shadow" style={{ width: '400px' }}>
				<div className="card-body p-4">
					<h4 className="card-title text-center mb-1 fw-bold">📚 BookStore</h4>
					<p className="text-center text-muted small mb-4">Sign in to your account</p>

					<form onSubmit={handleSubmit} noValidate>
						<div className="mb-3">
							<label className="form-label">Username</label>
							<input
								type="text"
								className={`form-control ${errors.username ? 'is-invalid' : ''}`}
								value={username}
								onChange={e => setUsername(e.target.value)}
								placeholder="Enter username"
							/>
							{errors.username && <div className="invalid-feedback">{errors.username}</div>}
						</div>

						<div className="mb-4">
							<label className="form-label">Password</label>
							<input
								type="password"
								className={`form-control ${errors.password ? 'is-invalid' : ''}`}
								value={password}
								onChange={e => setPassword(e.target.value)}
								placeholder="Enter password"
							/>
							{errors.password && <div className="invalid-feedback">{errors.password}</div>}
						</div>

						<button type="submit" className="btn btn-dark w-100" disabled={loading}>
							{loading ? 'Signing in...' : 'Sign In'}
						</button>
					</form>

					<hr />
					<div className="text-muted small">
						<strong>Demo credentials:</strong>
						<br />
						Admin: admin / admin123
						<br />
						User: user / user123
					</div>
				</div>
			</div>
		</div>
	);
}
