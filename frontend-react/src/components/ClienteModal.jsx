import { useState } from 'react';
import './ClienteModal.css';

const VALOR_INICIAL = {
  nome: '',
  tipo_pessoa: 'fisica',
  cpf: '',
  telefone: '',
  endereco: '',
  email: '',
};

export default function ClienteModal({ onClose, onSalvar, salvando }) {
  const [form, setForm] = useState(VALOR_INICIAL);

  const handleChange = (campo) => (e) =>
    setForm((prev) => ({ ...prev, [campo]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSalvar(form);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-card__header">
          <span>Cadastro de Clientes</span>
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
          <label className="field">
            <span className="field__label">Nome/Razão Social</span>
            <input
              className="field__input"
              value={form.nome}
              onChange={handleChange('nome')}
              required
            />
          </label>

          <label className="field">
            <span className="field__label">CPF/CNPJ</span>
            <input
              className="field__input"
              value={form.cpf}
              onChange={handleChange('cpf')}
              placeholder="Digite CPF ou CNPJ"
              required
            />
          </label>

          <label className="field">
            <span className="field__label">Email</span>
            <input
              className="field__input"
              type="email"
              value={form.email}
              onChange={handleChange('email')}
              placeholder="email@example.com"
            />
          </label>

          <label className="field">
            <span className="field__label">Telefone</span>
            <input
              className="field__input"
              value={form.telefone}
              onChange={handleChange('telefone')}
              placeholder="(99) 99999-9999"
            />
          </label>

          <label className="field">
            <span className="field__label">Endereço</span>
            <input
              className="field__input"
              value={form.endereco}
              onChange={handleChange('endereco')}
              placeholder="Rua, número, cidade, estado"
            />
          </label>

          <div className="field">
            <span className="field__label">Tipo</span>
            <div className="field__radios">
              <label>
                <input
                  type="radio"
                  name="tipo_pessoa"
                  value="fisica"
                  checked={form.tipo_pessoa === 'fisica'}
                  onChange={handleChange('tipo_pessoa')}
                />
                Pessoa Física
              </label>
              <label>
                <input
                  type="radio"
                  name="tipo_pessoa"
                  value="juridica"
                  checked={form.tipo_pessoa === 'juridica'}
                  onChange={handleChange('tipo_pessoa')}
                />
                Pessoa Jurídica
              </label>
            </div>
          </div>

          <div className="modal-card__actions">
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn btn--primary" disabled={salvando}>
              {salvando ? 'Salvando...' : 'Salvar Cliente'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
