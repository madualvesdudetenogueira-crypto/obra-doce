
import { useEffect, useState } from 'react'
import {
  Boxes,
  ShoppingBag,
  Users,
  AlertTriangle,
  ArrowUpRight,
  Heart
} from 'lucide-react'
import PageTitle from '../components/PageTitle'
import { supabase } from '../supabase'

const money = value =>
  Number(value || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  })

export default function Dashboard() {
  const [stats, setStats] = useState({
    products: 0,
    clients: 0,
    low: 0,
    sales: 0,
    total: 0
  })

  useEffect(() => {
    async function load() {
      const [p, c, s] = await Promise.all([
        supabase.from('produtos').select('id, quantidade, estoque_minimo'),
        supabase.from('clientes').select('id'),
        supabase.from('vendas').select('id, total')
      ])

      const products = p.data || []
      const sales = s.data || []

      setStats({
        products: products.length,
        clients: (c.data || []).length,
        low: products.filter(
          x => Number(x.quantidade || 0) <= Number(x.estoque_minimo || 0)
        ).length,
        sales: sales.length,
        total: sales.reduce(
          (sum, x) => sum + Number(x.total || 0),
          0
        )
      })
    }

    load()
  }, [])

  const cards = [
    {
      label: 'Produtos cadastrados',
      value: stats.products,
      icon: Boxes,
      color: 'pink'
    },
    {
      label: 'Clientes da loja',
      value: stats.clients,
      icon: Users,
      color: 'peach'
    },
    {
      label: 'Vendas registradas',
      value: stats.sales,
      icon: ShoppingBag,
      color: 'yellow'
    },
    {
      label: 'Itens com estoque baixo',
      value: stats.low,
      icon: AlertTriangle,
      color: 'rose'
    }
  ]

  return (
    <>
      <PageTitle
        eyebrow="BOM TE VER POR AQUI"
        title="Sua loja em um só lugar"
        description="Um resuminho para acompanhar tudo de pertinho."
      />

      <div className="welcome-banner">
        <div>
          <span className="eyebrow">OLÁ, ADMINISTRADOR(A)!</span>
          <h2>
            Hoje é dia de construir coisas boas.
            <Heart size={20} fill="currentColor" />
          </h2>
          <p>Confira como está o movimento da sua loja.</p>
        </div>

        <div className="banner-house">⌂</div>
      </div>

      <div className="stats-grid">
        {cards.map(({ label, value, icon: Icon, color }) => (
          <article className="stat-card" key={label}>
            <div className={`stat-icon ${color}`}>
              <Icon size={20} />
            </div>

            <span>{label}</span>
            <strong>{value}</strong>

            <small>
              <ArrowUpRight size={13} />
              Atualizado agora
            </small>
          </article>
        ))}
      </div>

      <section className="revenue-card">
        <div>
          <span className="eyebrow">VENDAS REGISTRADAS</span>
          <h2>{money(stats.total)}</h2>
          <p>Soma dos valores registrados no sistema.</p>
        </div>

        <div className="revenue-doodle">♥</div>
      </section>

      <p className="dashboard-tip">
        Dica da casa: mantenha os produtos e o estoque atualizados
        para não faltar nenhum material na hora da obra. ❤️
      </p>
    </>
  )
}
