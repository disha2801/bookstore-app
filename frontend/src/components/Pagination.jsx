export default function Pagination({ currentPage, totalPages, onPageChange }) {
	if (totalPages <= 1) return null;

	const pages = Array.from({ length: totalPages }, (_, i) => i);

	return (
		<nav>
			<ul className="pagination justify-content-center mb-0">
				<li className={`page-item ${currentPage === 0 ? 'disabled' : ''}`}>
					<button className="page-link" onClick={() => onPageChange(currentPage - 1)}>
						&laquo; Prev
					</button>
				</li>
				{pages.map(p => (
					<li key={p} className={`page-item ${p === currentPage ? 'active' : ''}`}>
						<button className="page-link" onClick={() => onPageChange(p)}>
							{p + 1}
						</button>
					</li>
				))}
				<li className={`page-item ${currentPage === totalPages - 1 ? 'disabled' : ''}`}>
					<button className="page-link" onClick={() => onPageChange(currentPage + 1)}>
						Next &raquo;
					</button>
				</li>
			</ul>
		</nav>
	);
}
