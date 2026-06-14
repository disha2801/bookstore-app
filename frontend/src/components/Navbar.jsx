import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
	const { user, logout, isAdmin } = useAuth();
	const navigate = useNavigate();

	const handleLogout = () => {
		logout();
		navigate('/login');
	};

	return (
		<nav className="navbar navbar-expand-lg navbar-dark bg-dark px-4">
			<Link className="navbar-brand fw-bold" to="/books">
				📚 BookStore
			</Link>
			<div className="collapse navbar-collapse">
				<ul className="navbar-nav me-auto">
					<li className="nav-item">
						<Link className="nav-link" to="/books">
							Books
						</Link>
					</li>
					{isAdmin() ? (
						<>
							<li className="nav-item">
								<Link className="nav-link" to="/orders">
									All Orders
								</Link>
							</li>
							<li className="nav-item">
								<Link className="nav-link" to="/books/new">
									Add Book
								</Link>
							</li>
						</>
					) : (
						<li className="nav-item">
							<Link className="nav-link" to="/orders">
								My Orders
							</Link>
						</li>
					)}
				</ul>
				{user && (
					<div className="d-flex align-items-center gap-3">
						<span className="text-light small">
							{user.username}
							<span className={`badge ms-2 ${isAdmin() ? 'bg-danger' : 'bg-secondary'}`}>{user.role}</span>
						</span>
						<button className="btn btn-outline-light btn-sm" onClick={handleLogout}>
							Logout
						</button>
					</div>
				)}
			</div>
		</nav>
	);
}
