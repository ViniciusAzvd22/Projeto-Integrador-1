import { useNavigate } from 'react-router-dom';
import './Sidebar.css';

const MENU = [
  { key: 'dashboard', label: 'Dashboard', icon: '⬛', path: '/' },
  { key: 'vendas', label: 'Vendas', icon: '🧾', path: '/vendas' },
  { key: 'estoque', label: 'Estoque', icon: '📦', path: '/estoque' },
  { key: 'pdv', label: 'PDV', icon: '🧾', path: '/pdv' },
  { key: 'clientes', label: 'Clientes', icon: '👥', path: '/clientes' },
];

export default function Sidebar({ active = 'clientes' }) {
  const navigate = useNavigate();

  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <div className="sidebar__gear">⚙</div>
        <div className="sidebar__brand-text">
          <span className="sidebar__brand-title">ROBERIO</span>
          <span className="sidebar__brand-sub">AUTOPEÇAS</span>
        </div>
      </div>

      <nav className="sidebar__menu">
        {MENU.map((item) => (
          <button
            key={item.key}
            className={`sidebar__item ${active === item.key ? 'sidebar__item--active' : ''}`}
            onClick={() => navigate(item.path)}
            type="button"
          >
            <span className="sidebar__icon">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>
    </aside>
  );
}
