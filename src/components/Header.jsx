
import { LogOut } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { supabase } from '../supabase'

const titles = {
  '/': ['BOM TE VER POR AQUI', 'Visão geral'],
  '/produtos': ['CATÁLOGO DA LOJA', 'Produtos'],
  '/categorias': ['ORGANIZAÇÃO', 'Categorias'],
  '/clientes': ['RELACIONAMENTO', 'Clientes'],
  '/fornecedores': ['PARCEIROS DA LOJA', 'Fornecedores'],
  '/vendas': ['CAIXA DA LOJA', 'Vendas'],
  '/compras': ['REPOSIÇÃO', 'Compras'],
  '/estoque': ['CONTROLE DA LOJA', 'Estoque'],
  '/relatorios': ['ACOMPANHAMENTO', 'Relatórios']
}

export default function Header() {
  const location = useLocation()
  const [eyebrow, title] =
    titles[location.pathname] || ['OBRADOCE', 'Painel']

  async function logout() {
    const { error } = await supabase.auth.signOut()

    if (error) alert(error.message)
  }

  return (
    <header className="topbar">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
      </div>

      <div className="top-actions">
        <div className="online-pill">
          <i />
          Loja conectada
        </div>

        <button
          className="icon-button"
          onClick={logout}
          title="Sair"
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  )
}
