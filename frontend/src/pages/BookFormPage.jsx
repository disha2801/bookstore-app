import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getBook, createBook, updateBook } from '../api/books';

const CATEGORIES = ['Fiction', 'Non-Fiction', 'Science', 'Biography'];

const blankBook = {
	title: '',
	author: '',
	category: '',
	price: 0,
	stock: 0
};

export default function BookFormPage() {
	const { id } = useParams();
	const isEdit = Boolean(id);
	const navigate = useNavigate();

	const [form, setForm] = useState(blankBook);
	const [errors, setErrors] = useState({});
	const [loading, setLoading] = useState(false);
	const [fetching, setFetching] = useState(isEdit);

	useEffect(() => {
		if (!isEdit) return;
		getBook(Number(id))
			.then(book => {
				setForm({
					title: book.title,
					author: book.author,
					category: book.category,
					price: book.price,
					stock: book.stock
				});
			})
			.catch(() => toast.error('Failed to load book'))
			.finally(() => setFetching(false));
	}, [id, isEdit]);

	const validate = () => {
		const errs = {};
		if (!form.title.trim()) errs.title = 'Title is required';
		if (!form.author.trim()) errs.author = 'Author is required';
		if (!form.category) errs.category = 'Category is required';
		if (!form.price || form.price <= 0) errs.price = 'Price must be greater than 0';
		if (form.stock < 0) errs.stock = 'Stock cannot be negative';
		setErrors(errs);
		return Object.keys(errs).length === 0;
	};

	const handleChange = (field, value) => {
		setForm(prev => ({ ...prev, [field]: value }));
		if (errors[field]) setErrors(prev => ({ ...prev, [field]: undefined }));
	};

	const handleSubmit = async e => {
		e.preventDefault();
		if (!validate()) return;

		setLoading(true);
		try {
			if (isEdit) {
				await updateBook(Number(id), form);
				toast.success('Book updated successfully');
			} else {
				await createBook(form);
				toast.success('Book added successfully');
			}
			navigate('/books');
		} catch (err) {
			const data = err.response?.data;
			if (data?.errors) {
				setErrors(data.errors);
				toast.error('Please fix the errors below');
			} else {
				toast.error(data?.message || 'Something went wrong');
			}
		} finally {
			setLoading(false);
		}
	};

	if (fetching)
		return (
			<div className="text-center py-5">
				<div className="spinner-border" />
			</div>
		);

	return (
		<div className="container py-4" style={{ maxWidth: '650px' }}>
			<Link to="/books" className="btn btn-outline-secondary btn-sm mb-3">
				&larr; Back
			</Link>
			<div className="card shadow-sm">
				<div className="card-body p-4">
					<h5 className="fw-bold mb-4">{isEdit ? 'Edit Book' : 'Add New Book'}</h5>

					<form onSubmit={handleSubmit} noValidate>
						<div className="row g-3">
							<div className="col-md-6">
								<label className="form-label">
									Title <span className="text-danger">*</span>
								</label>
								<input
									className={`form-control ${errors.title ? 'is-invalid' : ''}`}
									value={form.title}
									onChange={e => handleChange('title', e.target.value)}
								/>
								{errors.title && <div className="invalid-feedback">{errors.title}</div>}
							</div>

							<div className="col-md-6">
								<label className="form-label">
									Author <span className="text-danger">*</span>
								</label>
								<input
									className={`form-control ${errors.author ? 'is-invalid' : ''}`}
									value={form.author}
									onChange={e => handleChange('author', e.target.value)}
								/>
								{errors.author && <div className="invalid-feedback">{errors.author}</div>}
							</div>

							<div className="col-md-6">
								<label className="form-label">
									Category <span className="text-danger">*</span>
								</label>
								<select
									className={`form-select ${errors.category ? 'is-invalid' : ''}`}
									value={form.category}
									onChange={e => handleChange('category', e.target.value)}
								>
									<option value="">Select category</option>
									{CATEGORIES.map(c => (
										<option key={c}>{c}</option>
									))}
								</select>
								{errors.category && <div className="invalid-feedback">{errors.category}</div>}
							</div>

							<div className="col-md-6">
								<label className="form-label">
									Price (₹) <span className="text-danger">*</span>
								</label>
								<input
									type="number"
									className={`form-control ${errors.price ? 'is-invalid' : ''}`}
									value={form.price}
									min="0.01"
									step="0.01"
									onChange={e => handleChange('price', parseFloat(e.target.value))}
								/>
								{errors.price && <div className="invalid-feedback">{errors.price}</div>}
							</div>

							<div className="col-md-6">
								<label className="form-label">Stock</label>
								<input
									type="number"
									className={`form-control ${errors.stock ? 'is-invalid' : ''}`}
									value={form.stock}
									min="0"
									onChange={e => handleChange('stock', parseInt(e.target.value))}
								/>
								{errors.stock && <div className="invalid-feedback">{errors.stock}</div>}
							</div>

							<div className="col-12 d-flex gap-2 mt-1">
								<button type="submit" className="btn btn-dark" disabled={loading}>
									{loading ? 'Saving...' : isEdit ? 'Update Book' : 'Add Book'}
								</button>
								<Link to="/books" className="btn btn-outline-secondary">
									Cancel
								</Link>
							</div>
						</div>
					</form>
				</div>
			</div>
		</div>
	);
}
