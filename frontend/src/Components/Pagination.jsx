const Pagination = ({ pageInfo, page, onPrev, onNext }) => {
  if (!pageInfo || Object.keys(pageInfo).length === 0 || pageInfo.totalPages === 0) {
    return null;
  }

  return (
    <div className="flex items-center justify-between sm:justify-end gap-4 text-sm text-muted">
      <span>
        Page <strong className="text-ink">{pageInfo.page + 1}</strong> of{' '}
        <strong className="text-ink">{pageInfo.totalPages}</strong> ({pageInfo.totalElements} items)
      </span>
      <div className="flex gap-2">
        <button
          onClick={onPrev}
          disabled={page === 0}
          className="px-3 py-1.5 rounded-md border border-line bg-page text-ink font-medium hover:bg-line/50 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
        >
          Previous
        </button>
        <button
          onClick={onNext}
          disabled={pageInfo.totalPages <= page + 1}
          className="px-3 py-1.5 rounded-md border border-line bg-page text-ink font-medium hover:bg-line/50 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default Pagination;
