import './CarrinhoItem.css';

export default function CarrinhoItem({ item, onAlterarQtd, onAlterarDesconto, onRemover }) {
  const totalItem = (item.preco_venda - item.desconto) * item.quantidade;

  return (
    <div className="carrinho-item">
      <div className="carrinho-item__topo">
        <div>
          <div className="carrinho-item__nome">{item.nome}</div>
          <div className="carrinho-item__preco">
            R$ {Number(item.preco_venda).toFixed(2)} cada
          </div>
        </div>
        <button
          type="button"
          className="carrinho-item__remover"
          onClick={() => onRemover(item.id)}
          aria-label="Remover item"
        >
          ×
        </button>
      </div>

      <div className="carrinho-item__linha">
        <div className="carrinho-item__desconto">
          <span>Desconto (R$)</span>
          <input
            type="number"
            min="0"
            step="0.01"
            value={item.desconto}
            onChange={(e) => onAlterarDesconto(item.id, Number(e.target.value) || 0)}
          />
        </div>

        <div className="carrinho-item__qtd">
          <button type="button" onClick={() => onAlterarQtd(item.id, item.quantidade - 1)}>
            −
          </button>
          <span>{item.quantidade}</span>
          <button type="button" onClick={() => onAlterarQtd(item.id, item.quantidade + 1)}>
            +
          </button>
        </div>

        <div className="carrinho-item__total">R$ {totalItem.toFixed(2)}</div>
      </div>
    </div>
  );
}
