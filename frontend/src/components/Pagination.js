// build list of page numbers to show, with ...
export function getPageNumbers(currentPage, totalPages){
    //case 1: few enough pages, show all
    if (totalPages <= 7){
        return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    // case 2: near the beginning
    if (currentPage <= 4){
        return [1, 2, 3, 4, 5, '...', totalPages];
    }
    //case 3: near the end
    if (currentPage >= totalPages - 3) {
        return [1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    }
    // case 4: middle
    return [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages];
}

function Pagination({ currentPage, totalPages, onPageChange }){
    if (totalPages <= 1) return null;       // only 1 page
    const pages = getPageNumbers(currentPage, totalPages);

    return(
        <div className="pagination">
            <button onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1}>
                Previous
            </button>

            {pages.map((page, index) =>
                page === '...' ? (
                    <span key={`ellipsis-${index}`} className="ellipsis">...</span>
                ) : (
                    <button
                        key={page}
                        onClick={() => onPageChange(page)}
                        className={page === currentPage ? 'page active' : 'page'}
                    >
                        {page}
                    </button>
                )
            )}

            <button onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === totalPages}>
                Next
            </button>
        </div>
    );
}

export default Pagination;  

