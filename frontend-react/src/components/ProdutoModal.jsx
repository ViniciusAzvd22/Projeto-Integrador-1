import { useState } from 'react';
import './ProdutoModal.css';

// Gera código de barras aleatório
const gerarCodigoBarras = () => {
  return Math.floor(Math.random() * 9000000000000) + 1000000000000;
};

const VALOR_INICIAL = {
  cod_barras: gerarCodigoBarras().toString(),
  referencia: '',
  nome: '',
  marca: '',
  preco_compra: '',
  preco_venda: '',
  estoque_minimo: '',
  estoque: 0,
  setor: 'Peças',
};

export default function ProdutoModal({ onClose, onSalvar, salvando, produtoParaEditar }) {
  const [form, setForm] = useState(produtoParaEditar || {
    cod_barras: gerarCodigoBarras().toString(),
    referencia: '',
    nome: '',
    marca: '',
    preco_compra: '',
    preco_venda: '',
    estoque_minimo: '',
    estoque: 0,
    setor: 'Peças',
  });
  const [gerandoBarras, setGerandoBarras] = useState(false);

  const regenerarBarras = () => {
    setGerandoBarras(true);
    setTimeout(() => {
      setForm((prev) => ({ ...prev, cod_barras: gerarCodigoBarras().toString() }));
      setGerandoBarras(false);
    }, 300);
  };

  const handleChange = (campo) => (e) => {
    let valor = e.target.value;
    if (['preco_compra', 'preco_venda', 'estoque_minimo', 'estoque'].includes(campo)) {
      const numero = parseFloat(valor);
      valor = Number.isNaN(numero) ? 0 : Math.max(0, numero);
    }
    setForm((prev) => ({ ...prev, [campo]: valor }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validar campos obrigatórios
    if (!form.referencia || !form.nome || form.preco_compra === '' || form.preco_venda === '') {
      alert('Preencha todos os campos obrigatórios (referência, nome, preços)');
      return;
    }
    
    // Converter strings vazias em valores padrão
    const produtoParaEnviar = {
      ...form,
      preco_compra: Math.max(0, parseFloat(form.preco_compra) || 0),
      preco_venda: Math.max(0, parseFloat(form.preco_venda) || 0),
      estoque_minimo: Math.max(0, parseInt(form.estoque_minimo) || 0),
      estoque: Math.max(0, parseInt(form.estoque) || 0),
    };
    
    onSalvar(produtoParaEnviar);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card modal-card--wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-card__header">
          <span>{produtoParaEditar ? 'Editar Produto' : 'Cadastro de Produtos'}</span>
          <button
            type="button"
            className="modal-card__close"
            onClick={onClose}
            aria-label="Fechar"
          >
            ×
          </button>
        </div>

        <form className="modal-card__body" onSubmit={handleSubmit}>
          <div className="modal-card__grid">
            <label className="field">
              <span className="field__label">Código de Barras (Aleatório)</span>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  className="field__input"
                  value={form.cod_barras}
                  disabled
                  placeholder="Gerado automaticamente"
                  style={{ flex: 1 }}
                />
                <button
                  type="button"
                  onClick={regenerarBarras}
                  disabled={gerandoBarras || produtoParaEditar}
                  style={{
                    padding: '8px 16px',
                    cursor: (gerandoBarras || produtoParaEditar) ? 'not-allowed' : 'pointer',
                    opacity: (gerandoBarras || produtoParaEditar) ? 0.6 : 1,
                    background: '#007bff',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    fontSize: '12px',
                    whiteSpace: 'nowrap',
                  }}
                >
                  🔄 Novo
                </button>
              </div>
            </label>

            <label className="field">
              <span className="field__label">Referência</span>
              <input
                className="field__input"
                value={form.referencia}
                onChange={handleChange('referencia')}
                required
              />
            </label>

            <label className="field">
              <span className="field__label">Nome Do Produto</span>
              <input
                className="field__input"
                value={form.nome}
                onChange={handleChange('nome')}
                required
              />
            </label>

            <label className="field">
              <span className="field__label">Marca</span>
              <input
                className="field__input"
                value={form.marca}
                onChange={handleChange('marca')}
              />
            </label>

            <label className="field">
              <span className="field__label">Setor</span>
              <input
                className="field__input"
                value={form.setor}
                onChange={handleChange('setor')}
              />
            </label>

            <label className="field">
              <span className="field__label">Estoque Atual</span>
              <input
                type="number"
                min="0"
                className="field__input"
                value={form.estoque ?? 0}
                onChange={handleChange('estoque')}
                disabled
                readOnly
                title="O estoque é atualizado automaticamente pelas vendas"
              />
            </label>

            <label className="field">
              <span className="field__label">Estoque Mínimo</span>
              <input
                type="number"
                min="0"
                className="field__input"
                value={form.estoque_minimo}
                onChange={handleChange('estoque_minimo')}
              />
            </label>

            <label className="field">
              <span className="field__label">Preço de Compra (R$)</span>
              <input
                type="number"
                min="0"
                step="0.01"
                className="field__input"
                value={form.preco_compra}
                onChange={handleChange('preco_compra')}
                required
              />
            </label>

            <label className="field">
              <span className="field__label">Preço de Venda (R$)</span>
              <input
                type="number"
                min="0"
                step="0.01"
                className="field__input"
                value={form.preco_venda}
                onChange={handleChange('preco_venda')}
                required
              />
            </label>
          </div>

          <div className="modal-card__actions">
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn btn--primary" disabled={salvando}>
              {salvando ? 'Salvando...' : 'Salvar Produto'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
