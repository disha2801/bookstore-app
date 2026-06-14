import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getBook, deleteBook } from '../api/books';
import { placeOrder } from '../api/orders';
import { useAuth } from '../context/AuthContext';

export default function BookDetailPage() {
	const { id } = useParams();
	const [book, setBook] = useState(null);
	const [loading, setLoading] = useState(true);
	const [qty, setQty] = useState(1);
	const [qtyError, setQtyError] = useState('');
	const [buying, setBuying] = useState(false);
	const { isAdmin } = useAuth();
	const navigate = useNavigate();

	const fetchBook = () => {
		setLoading(true);
		getBook(Number(id))
			.then(data => {
				setBook(data);
				setQty(1);
			})
			.catch(() => toast.error('Book not found'))
			.finally(() => setLoading(false));
	};

	useEffect(() => {
		fetchBook();
	}, [id]);

	const handleDelete = async () => {
		if (!book) return;
		if (!window.confirm(`Delete "${book.title}"?`)) return;
		try {
			await deleteBook(book.id);
			toast.success('Book deleted');
			navigate('/books');
		} catch (err) {
			toast.error(err.response?.data?.message || 'Failed to delete');
		}
	};

	const handleBuy = async () => {
		if (!book) return;
		const parsedQty = Math.max(1, Math.min(book.stock, Number(qty) || 1));
		if (parsedQty < 1) {
			toast.error('Please enter a valid quantity');
			return;
		}
		setQty(parsedQty);
		setBuying(true);
		try {
			await placeOrder({ bookId: book.id, quantity: parsedQty });
			toast.success(`Purchased ${parsedQty} copy of "${book.title}"!`);
			fetchBook();
		} catch (err) {
			toast.error(err.response?.data?.message || 'Purchase failed');
		} finally {
			setBuying(false);
		}
	};

	if (loading)
		return (
			<div className="text-center py-5">
				<div className="spinner-border" />
			</div>
		);
	if (!book)
		return (
			<div className="container py-4">
				<div className="alert alert-danger">Book not found.</div>
			</div>
		);

	return (
		<div className="container py-4" style={{ maxWidth: '700px' }}>
			<Link to="/books" className="btn btn-outline-secondary btn-sm mb-3">
				&larr; Back
			</Link>

			<div className="card shadow-sm">
				<div className="card-body p-4">
					<div className="d-flex justify-content-between align-items-start">
						<div>
							<h4 className="fw-bold mb-1">{book.title}</h4>
							<p className="text-muted mb-2">by {book.author}</p>
							<span className="badge bg-secondary">{book.category}</span>
						</div>
						<div className="text-end">
							<div className="fs-4 fw-bold text-dark">₹{Number(book.price).toFixed(2)}</div>
							<span className={`badge ${book.stock > 0 ? 'bg-success' : 'bg-danger'}`}>
								{book.stock > 0 ? `${book.stock} in stock` : 'Out of stock'}
							</span>
						</div>
					</div>

					<hr />

					{isAdmin() && (
						<div className="d-flex gap-2 mt-3">
							<Link to={`/books/${book.id}/edit`} className="btn btn-outline-primary btn-sm">
								Edit
							</Link>
							<button className="btn btn-outline-danger btn-sm" onClick={handleDelete}>
								Delete
							</button>
						</div>
					)}

					{!isAdmin() && (
						<>
							<hr />
							{book.stock > 0 ? (
								<div className="mt-2">
									<p className="fw-semibold mb-2">Purchase</p>
									<div className="d-flex align-items-center gap-3">
										<div className="d-flex align-items-center gap-2">
											<label className="form-label mb-0 small">Qty</label>
											<input
												type="number"
												className={`form-control form-control-sm ${qtyError ? 'is-invalid' : ''}`}
												style={{ width: '72px' }}
												value={qty}
												onChange={e => {
													const val = e.target.value;
													setQty(val);
													const n = Number(val);
													if (val === '' || n <= 0) setQtyError('Quantity must be at least 1');
													else if (n > book.stock) setQtyError(`Max ${book.stock}`);
													else setQtyError('');
												}}
											/>
											{qtyError && <div className="text-danger small">{qtyError}</div>}
										</div>
										<button
											className="btn btn-dark btn-sm"
											onClick={handleBuy}
											disabled={buying || !!qtyError || Number(qty) < 1}
										>
											{buying ? 'Processing...' : 'Buy Now'}
										</button>
										<span className="text-muted small">
											Total: ₹{(Number(book.price) * (Number(qty) || 0)).toFixed(2)}
										</span>
									</div>
								</div>
							) : (
								<p className="text-danger mt-2 small mb-0">Currently out of stock.</p>
							)}
						</>
					)}
				</div>
			</div>
		</div>
	);
}
