import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { ToastContainer } from 'react-toastify';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'react-toastify/dist/ReactToastify.css';

import { store } from './store/store';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import LoginPage from './pages/LoginPage';
import BooksPage from './pages/BooksPage';
import BookDetailPage from './pages/BookDetailPage';
import BookFormPage from './pages/BookFormPage';
import OrdersPage from './pages/OrdersPage';
import { useAuth } from './context/AuthContext';

function Layout() {
	const { user } = useAuth();
	return (
		<>
			{user && <Navbar />}
			<Routes>
				<Route path="/login" element={<LoginPage />} />
				<Route
					path="/books"
					element={
						<ProtectedRoute>
							<BooksPage />
						</ProtectedRoute>
					}
				/>
				<Route
					path="/books/new"
					element={
						<ProtectedRoute adminOnly>
							<BookFormPage />
						</ProtectedRoute>
					}
				/>
				<Route
					path="/books/:id"
					element={
						<ProtectedRoute>
							<BookDetailPage />
						</ProtectedRoute>
					}
				/>
				<Route
					path="/books/:id/edit"
					element={
						<ProtectedRoute adminOnly>
							<BookFormPage />
						</ProtectedRoute>
					}
				/>
				<Route
					path="/orders"
					element={
						<ProtectedRoute>
							<OrdersPage />
						</ProtectedRoute>
					}
				/>
				<Route path="*" element={<Navigate to="/books" replace />} />
			</Routes>
		</>
	);
}

export default function App() {
	return (
		<Provider store={store}>
			<BrowserRouter>
				<Layout />
				<ToastContainer position="top-right" autoClose={3000} hideProgressBar />
			</BrowserRouter>
		</Provider>
	);
}
