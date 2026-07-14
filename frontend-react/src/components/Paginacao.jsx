import './Paginacao.css';

export default function Paginacao({ pagina, totalPaginas, onMudarPagina }) {
  if (totalPaginas <= 1) return null;

  const paginasVisiveis = () => {
    const paginas = new Set([1, 2, totalPaginas - 1, totalPaginas, pagina]);
    return [...paginas]
      .filter((p) => p >= 1 && p <= totalPaginas)
      .sort((a, b) => a - b);
  };

  const lista = paginasVisiveis();

  return (
    <div className="paginacao">
      <button
        type="button"
        disabled={pagina === 1}
        onClick={() => onMudarPagina(pagina - 1)}
      >
        ← Anterior
      </button>

      {lista.map((p, idx) => {
        const anterior = lista[idx - 1];
        const mostrarReticencias = anterior !== undefined && p - anterior > 1;
        return (
          <span key={p} className="paginacao__grupo">
            {mostrarReticencias && <span className="paginacao__reticencias">...</span>}
            <button
              type="button"
              className={`paginacao__numero ${p === pagina ? 'paginacao__numero--ativo' : ''}`}
              onClick={() => onMudarPagina(p)}
            >
              {p}
            </button>
          </span>
        );
      })}

      <button
        type="button"
        disabled={pagina === totalPaginas}
        onClick={() => onMudarPagina(pagina + 1)}
      >
        Próximo →
      </button>
    </div>
  );
}
