import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({
  currentPage,
  totalPages,
  handleNextPage,
  handlePreviousPage,
  onPageChange,
}) {
  // Guard clause for invalid props
  if (!totalPages || totalPages <= 1) return null;
  if (currentPage < 1) return null;

  const getPageNumbers = () => {
    let pages = [];

    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);

      if (currentPage > 4) {
        pages.push("...");
      }

      for (
        let i = Math.max(2, currentPage - 1);
        i <= Math.min(totalPages - 1, currentPage + 1);
        i++
      ) {
        pages.push(i);
      }

      if (currentPage < totalPages - 3) {
        pages.push("...");
      }

      pages.push(totalPages);
    }

    return pages;
  };

  return (
    <div className="flex flex-wrap items-center justify-center pt-8 md:pt-10 gap-1 md:gap-3">
      <button
        onClick={handlePreviousPage}
        disabled={currentPage === 1}
        className={`p-1.5 md:p-2 rounded-md border text-sm transition-colors ${currentPage === 1
            ? "bg-gray-100 text-gray-400 cursor-not-allowed dark:bg-slate-800 dark:text-slate-500 dark:border-slate-700"
            : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 dark:hover:bg-slate-700"
          }`}
        title="Sebelumnya"
      >
        <ChevronLeft className="w-3.5 h-3.5 md:w-4 md:h-4" />
      </button>

      {/* Page Numbers */}
      <div className="flex flex-wrap items-center justify-center gap-1">
        {getPageNumbers().map((page, index) =>
          page === "..." ? (
            <span
              key={index}
              className="px-1.5 md:px-2 text-gray-400 select-none font-medium dark:text-slate-500 text-xs md:text-sm"
            >
              ...
            </span>
          ) : (
            <button
              key={page}
              onClick={() => onPageChange(page)}  
              className={`cursor-pointer px-2.5 py-1 md:px-3 md:py-1 rounded-md text-xs md:text-sm font-medium transition-colors ${page === currentPage
                  ? "bg-teal-700 text-white dark:bg-teal-600"
                  : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-100 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 dark:hover:bg-slate-700"
                }`}
            >
              {page}
            </button>
          )
        )}
      </div>

      {/* Next Button */}
      <button
        onClick={handleNextPage}
        disabled={currentPage === totalPages}
        className={`p-1.5 md:p-2 rounded-md border text-sm transition-colors ${currentPage === totalPages
            ? "bg-gray-100 text-gray-400 cursor-not-allowed dark:bg-slate-800 dark:text-slate-500 dark:border-slate-700"
            : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 dark:hover:bg-slate-700"
          }`}
        title="Selanjutnya"
      >
        <ChevronRight className="w-3.5 h-3.5 md:w-4 md:h-4" />
      </button>
    </div>
  );
}
