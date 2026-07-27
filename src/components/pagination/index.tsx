export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}: PaginationProps) {
  // Calcular os índices corretamente
  const itemsPerPage = 5;
  const from = (currentPage - 1) * itemsPerPage + 1;
  const to = Math.min(currentPage * itemsPerPage, totalPages * itemsPerPage);

  return (
    <div className="flex items-center justify-between mt-4">
      <p className="text-gray-500 text-sm">
        Mostrando {from} a {to} de {totalPages * itemsPerPage} produtos
      </p>
      <div className="flex items-center space-x-2">
        <button
          className="px-4 disabled:bg-gray-300 disabled:cursor-not-allowed text-sm py-2 rounded-md bg-teal-600 text-white hover:bg-teal-700 cursor-pointer"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
        >
          Anterior
        </button>
        <span className="text-sm text-gray-600 px-2">
          {currentPage} / {totalPages}
        </span>
        <button
          className="px-4 disabled:bg-gray-300 disabled:cursor-not-allowed text-sm py-2 rounded-md bg-teal-600 text-white hover:bg-teal-700 cursor-pointer"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages || totalPages === 0}
        >
          Próxima
        </button>
      </div>
    </div>
  );
}