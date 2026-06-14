import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getBooks, deleteBook } from '../api/books';
import Pagination from '../components/Pagination';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = ['Fiction', 'Non-Fiction', 'Science', 'Biography'];

export default function BooksPage() {
	const { isAdmin } = useAuth();
	const [data, setData] = useState(null);
	const [page, setPage] = useState(0);
	const [search, setSearch] = useState('');
	const [searchText, setSearchText] = useState('');
	const [category, setCategory] = useState('');
	const [sortBy, setSortBy] = useState('id');
	const [sortDir, setSortDir] = useState('desc');
	const [loading, setLoading] = useState(false);
	const [removingId, setRemovingId] = useState(null);
	const [tick, setTick] = useState(0);

	useEffect(() => {
		let cancelled = false;
		setLoading(true);
		getBooks({ page, size: 3, search: search || undefined, category: category || undefined, sortBy, sortDir })
			.then(result => {
				if (!cancelled) setData(result);
			})
			.catch(err => {
				if (!cancelled) toast.error(err.response?.data?.message || 'Failed to load books');
			})
			.finally(() => {
				if (!cancelled) setLoading(false);
			});
		return () => {
			cancelled = true;
		};
	}, [page, search, category, sortBy, sortDir, tick]);

	const handleSearch = e => {
		e.preventDefault();
		setPage(0);
		setSearch(searchText);
		setCategory('');
	};

	const pickCategory = cat => {
		setPage(0);
		setCategory(cat);
		setSearch('');
		setSearchText('');
	};

	const handleDelete = async (id, title) => {
		if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
		setRemovingId(id);
		try {
			await deleteBook(id);
			toast.success('Book deleted');
			setTick(k => k + 1);
		} catch (err) {
			toast.error(err.response?.data?.message || 'Failed to delete book');
		} finally {
			setRemovingId(null);
		}
	};

	return (
		<div className="container-fluid py-4 px-4">
			<div className="d-flex justify-content-between align-items-center mb-3">
				<h5 className="mb-0 fw-bold">Books</h5>
				{isAdmin() && (
					<Link to="/books/new" className="btn btn-dark btn-sm">
						+ Add Book
					</Link>
				)}
			</div>

			<div className="row g-2 mb-3">
				<div className="col-md-5">
					<form onSubmit={handleSearch} className="d-flex gap-2">
						<input
							type="text"
							className="form-control form-control-sm"
							placeholder="Search by title or author..."
							value={searchText}
							onChange={e => setSearchText(e.target.value)}
						/>
						<button type="submit" className="btn btn-outline-dark btn-sm">
							Search
						</button>
						{(search || category) && (
							<button
								type="button"
								className="btn btn-outline-secondary btn-sm"
								onClick={() => {
									setSearch('');
									setSearchText('');
									setCategory('');
									setPage(0);
								}}
							>
								Clear
							</button>
						)}
					</form>
				</div>
				<div className="col-md-4 d-flex gap-1 flex-wrap">
					{CATEGORIES.map(cat => (
						<button
							key={cat}
							className={`btn btn-sm ${category === cat ? 'btn-dark' : 'btn-outline-secondary'}`}
							onClick={() => pickCategory(cat)}
						>
							{cat}
						</button>
					))}
				</div>
				<div className="col-md-3 d-flex gap-2 align-items-center justify-content-end">
					<select
						className="form-select form-select-sm"
						value={sortBy}
						onChange={e => {
							setSortBy(e.target.value);
							setPage(0);
						}}
						style={{ maxWidth: '130px' }}
					>
						<option value="title">Title</option>
						<option value="author">Author</option>
						<option value="price">Price</option>
						<option value="stock">Stock</option>
						<option value="category">Category</option>
					</select>
					<button
						className="btn btn-outline-secondary btn-sm"
						onClick={() => {
							setSortDir(d => (d === 'asc' ? 'desc' : 'asc'));
							setPage(0);
						}}
						title={sortDir === 'asc' ? 'Ascending' : 'Descending'}
					>
						{sortDir === 'asc' ? '↑' : '↓'}
					</button>
				</div>
			</div>

			{loading ? (
				<div className="text-center py-5">
					<div className="spinner-border text-secondary" role="status" />
				</div>
			) : data?.content.length === 0 ? (
				<div className="alert alert-info">No books found.</div>
			) : (
				<>
					<div className="table-responsive">
						<table className="table table-hover table-bordered align-middle small">
							<thead className="table-dark">
								<tr>
									<th>Title</th>
									<th>Author</th>
									<th>Category</th>
									<th>Price</th>
									<th>Stock</th>
									{isAdmin() && <th style={{ width: '120px' }}>Actions</th>}
								</tr>
							</thead>
							<tbody>
								{data?.content.map(book => (
									<tr key={book.id}>
										<td>
											<Link to={`/books/${book.id}`} className="text-decoration-none fw-semibold">
												{book.title}
											</Link>
										</td>
										<td>{book.author}</td>

										<td>
											<span className="badge bg-secondary">{book.category}</span>
										</td>
										<td>₹{Number(book.price).toFixed(2)}</td>
										<td>
											<span className={`badge ${book.stock > 0 ? 'bg-success' : 'bg-danger'}`}>
												{book.stock > 0 ? book.stock : 'Out of stock'}
											</span>
										</td>
										{isAdmin() && (
											<td>
												<Link to={`/books/${book.id}/edit`} className="btn btn-outline-primary btn-sm me-1">
													Edit
												</Link>
												<button
													className="btn btn-outline-danger btn-sm"
													onClick={() => handleDelete(book.id, book.title)}
													disabled={removingId === book.id}
												>
													{removingId === book.id ? '...' : 'Del'}
												</button>
											</td>
										)}
									</tr>
								))}
							</tbody>
						</table>
					</div>

					<div className="d-flex justify-content-between align-items-center mt-3">
						<small className="text-muted">
							Showing {data?.content.length} of {data?.totalElements} books
						</small>
						<Pagination currentPage={page} totalPages={data?.totalPages ?? 0} onPageChange={setPage} />
					</div>
				</>
			)}
		</div>
	);
}
