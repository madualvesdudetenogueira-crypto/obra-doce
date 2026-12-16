
import { NavLink } from 'react-router-dom'
import {
  Boxes,
  ChartNoAxesCombined,
  ContactRound,
  Handshake,
  House,
  Layers3,
  PackagePlus,
  ShoppingCart,
  Warehouse
} from 'lucide-react'

const links = [
  { to: '/', label: 'Visão geral', icon: House, end: true },
  { to: '/produtos', label: 'Produtos', icon: Boxes },
  { to: '/categorias', label: 'Categorias', icon: Layers3 },
  { to: '/clientes', label: 'Clientes', icon: ContactRound },
  { to: '/fornecedores', label: 'Fornecedores', icon: Handshake },
  { to: '/vendas', label: 'Vendas', icon: ShoppingCart },
  { to: '/compras', label: 'Compras', icon: PackagePlus },
  { to: '/estoque', label: 'Estoque', icon: Warehouse },
  { to: '/relatorios', label: 'Relatórios', icon: ChartNoAxesCombined }
]

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">⌂</div>

        <div>
          <strong>ObraDoce</strong>
          <small>MATERIAIS & CONSTRUÇÃO</small>
        </div>
      </div>

      <div className="side-label">MENU DA LOJA</div>

      <nav>
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              isActive ? 'nav-link active' : 'nav-link'
            }
          >
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-note">
        <span>♥</span>
        <b>Construindo sonhos</b>
        <small>Um tijolinho de cada vez.</small>
      </div>

      <div className="side-footer">PAINEL ADMINISTRATIVO</div>
    </aside>
  )
}
