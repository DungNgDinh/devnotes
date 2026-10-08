import Link from 'next/link';
import type { PaginationInfo } from '@/src/lib/posts';

export default function Pagination({
  pagination,
  currentPage,
  basePath,
}: {
  pagination: PaginationInfo;
  currentPage: number;
  basePath: string;
}) {
  if (pagination.totalPages <= 1) return null;

  const hrefFor = (page: number) => `${basePath}${basePath.includes('?') ? '&' : '?'}page=${page}`;

  return (
    <nav className="pagination" aria-label="Pagination">
      <Link
        href={currentPage <= 1 ? '#' : hrefFor(currentPage - 1)}
        aria-disabled={currentPage <= 1}
        className={`pagination__btn${currentPage <= 1 ? ' pagination__btn--disabled' : ''}`}
      >
        ← Previous
      </Link>
      <span className="pagination__status">
        Page {pagination.page} of {pagination.totalPages}
      </span>
      <Link
        href={currentPage >= pagination.totalPages ? '#' : hrefFor(currentPage + 1)}
        aria-disabled={currentPage >= pagination.totalPages}
        className={`pagination__btn${currentPage >= pagination.totalPages ? ' pagination__btn--disabled' : ''}`}
      >
        Next →
      </Link>
    </nav>
  );
}
