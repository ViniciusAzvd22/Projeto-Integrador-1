import './ProdutoResultado.css';

export default function ProdutoResultado({ produto, onAdicionar }) {
  return (
    <button
      type="button"
      className="produto-resultado"
      onClick={() => onAdicionar(produto)}
    >
      <div className="produto-resultado__info">
        <span className="produto-resultado__nome">{produto.nome}</span>
        <span className="produto-resultado__detalhe">Marca: {produto.marca}</span>
        {produto.referencia && <span className="produto-resultado__detalhe">Ref: {produto.referencia}</span>}
      </div>
      <div className="produto-resultado__valores">
        <span className="produto-resultado__preco">
          R$ {Number(produto.preco_venda).toFixed(2)}
        </span>
        <span className="produto-resultado__estoque">Estoque: {produto.estoque}</span>
      </div>
    </button>
  );
}
