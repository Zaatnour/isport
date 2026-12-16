// Pagination numérotée (1, 2, 3...) sous la liste des événements.
function Pagination(props) {
  if (props.pageCount <= 1) return null;

  const pages = Array.from({ length: props.pageCount }, (_, i) => i + 1);

  return (
    <nav aria-label="Pagination des événements">
      {pages.map((n) => (
        <button
          key={n}
          type="button"
          aria-current={n === props.page ? "page" : undefined}
          disabled={n === props.page}
          onClick={() => props.onChange(n)}
        >
          {n}
        </button>
      ))}
    </nav>
  );
}

export default Pagination;
