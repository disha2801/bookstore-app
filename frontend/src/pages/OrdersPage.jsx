import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { getMyOrders, getAllOrders } from '../api/orders';
import { useAuth } from '../context/AuthContext';

export default function OrdersPage() {
	const { isAdmin } = useAuth();
	const [orders, setOrders] = useState([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		setLoading(true);
		const req = isAdmin() ? getAllOrders() : getMyOrders();
		req
			.then(setOrders)
			.catch(err => toast.error(err.response?.data?.message || 'Failed to load orders'))
			.finally(() => setLoading(false));
	}, []);

	const formatDate = dt => new Date(dt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

	return (
		<div className="container-fluid py-4 px-4">
			<div className="d-flex justify-content-between align-items-center mb-3">
				<h5 className="mb-0 fw-bold">{isAdmin() ? 'All Orders' : 'My Orders'}</h5>
			</div>

			{loading ? (
				<div className="text-center py-5">
					<div className="spinner-border text-secondary" role="status" />
				</div>
			) : orders.length === 0 ? (
				<div className="alert alert-info">No orders found.</div>
			) : (
				<div className="table-responsive">
					<table className="table table-hover table-bordered align-middle small">
						<thead className="table-dark">
							<tr>
								<th>#</th>
								<th>Book</th>
								<th>Author</th>
								{isAdmin() && <th>Buyer</th>}
								<th>Qty</th>
								<th>Unit Price</th>
								<th>Total</th>
								<th>Date</th>
							</tr>
						</thead>
						<tbody>
							{orders.map((o, i) => (
								<tr key={o.id}>
									<td className="text-muted">{i + 1}</td>
									<td className="fw-semibold">{o.bookTitle}</td>
									<td>{o.bookAuthor}</td>
									{isAdmin() && <td>{o.username}</td>}
									<td>{o.quantity}</td>
									<td>₹{Number(o.unitPrice).toFixed(2)}</td>
									<td className="fw-semibold">₹{Number(o.totalPrice).toFixed(2)}</td>
									<td className="text-muted">{formatDate(o.orderedAt)}</td>
								</tr>
							))}
						</tbody>
						<tfoot>
							<tr className="table-light">
								<td colSpan={isAdmin() ? 6 : 5} className="text-end fw-semibold">
									Grand Total
								</td>
								<td className="fw-bold">₹{orders.reduce((sum, o) => sum + Number(o.totalPrice), 0).toFixed(2)}</td>
								<td />
							</tr>
						</tfoot>
					</table>
				</div>
			)}
		</div>
	);
}
