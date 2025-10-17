
export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}: PaginationProps) {
  const from = (currentPage - 1) * 5 + 1;
  const to = Math.min(currentPage * 5, totalPages * 5);

  return (
    <div className="flex items-center justify-between mt-4">
      <p className="text-gray-500 text-sm">
        Mostrando {from} a {to} de {totalPages * 5} produtos
      </p>
      <div className="flex items-center space-x-2">
        <button
          className="px-4 disabled:bg-gray-300 disabled:cursor-not-allowed text-sm py-2 rounded-md bg-teal-600 text-white hover:bg-teal-700 cursor-pointer"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
        >
          Anterior
        </button>
        <button
          className="px-4 disabled:bg-gray-300 disabled:cursor-not-allowed text-sm py-2 rounded-md bg-teal-600 text-white hover:bg-teal-700 cursor-pointer"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          Próxima
        </button>
      </div>
    </div>
  );
}
