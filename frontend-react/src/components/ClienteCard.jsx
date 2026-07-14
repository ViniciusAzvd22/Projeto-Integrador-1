import './ClienteCard.css';

export default function ClienteCard({ cliente }) {
  const ehFisica = (cliente.tipo_pessoa || cliente.tipo_documento) === 'fisica';

  return (
    <div className="cliente-card">
      <div className="cliente-card__nome">{cliente.nome}</div>
      <span className={`cliente-card__badge ${ehFisica ? 'badge--fisica' : 'badge--juridica'}`}>
        {ehFisica ? 'Pessoa Física' : 'Pessoa Jurídica'}
      </span>

      <div className="cliente-card__linha">
        <span className="cliente-card__rotulo">CPF/CNPJ</span>
        <span>{cliente.cpf || cliente.documento}</span>
      </div>

      {cliente.telefone && (
        <div className="cliente-card__linha cliente-card__linha--icone">
          <span>📞</span>
          <span>{cliente.telefone}</span>
        </div>
      )}

      {cliente.endereco && (
        <div className="cliente-card__linha cliente-card__linha--icone">
          <span>📍</span>
          <span>{cliente.endereco}</span>
        </div>
      )}
    </div>
  );
}
