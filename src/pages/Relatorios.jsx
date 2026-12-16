
import { useEffect, useState } from 'react'
import {
  ChartNoAxesCombined,
  ShoppingBag,
  PackageCheck
} from 'lucide-react'
import PageTitle from '../components/PageTitle'
import { supabase } from '../supabase'

const money = v =>
  Number(v || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  })

export default function Relatorios() {
  const [sales, setSales] = useState([])
  const [purchases, setPurchases] = useState([])
  const [products, setProducts] = useState([])

  useEffect(() => {
    Promise.all([
      supabase.from('vendas').select('total,created_at'),
      supabase.from('compras').select('total,created_at'),
      supabase.from('produtos').select('id,quantidade,preco_venda')
    ]).then(([s, c, p]) => {
      setSales(s.data || [])
      setPurchases(c.data || [])
      setProducts(p.data || [])
    })
  }, [])

  const sold = sales.reduce(
    (a, x) => a + Number(x.total || 0),
    0
  )

  const bought = purchases.reduce(
    (a, x) => a + Number(x.total || 0),
    0
  )

  const inventory = products.reduce(
    (a, x) =>
      a + Number(x.quantidade || 0) *
      Number(x.preco_venda || 0),
    0
  )

  return (
    <>
      <PageTitle
        eyebrow="ACOMPANHAMENTO"
        title="Relatórios"
        description="Um panorama simples das movimentações registradas na loja."
      />

      <div className="report-grid">
        <article className="report-card">
          <div className="stat-icon pink">
            <ShoppingBag />
          </div>
          <span>Total em vendas</span>
          <strong>{money(sold)}</strong>
          <small>{sales.length} venda(s) registrada(s)</small>
        </article>

        <article className="report-card">
          <div className="stat-icon peach">
            <PackageCheck />
          </div>
          <span>Total em compras</span>
          <strong>{money(bought)}</strong>
          <small>{purchases.length} compra(s) registrada(s)</small>
        </article>

        <article className="report-card">
          <div className="stat-icon yellow">
            <ChartNoAxesCombined />
          </div>
          <span>Valor estimado do estoque</span>
          <strong>{money(inventory)}</strong>
          <small>Quantidade × preço de venda</small>
        </article>
      </div>

      <div className="dashboard-tip">
        Os relatórios consideram os lançamentos registrados no sistema.
        Para números confiáveis, mantenha compras, vendas e produtos
        atualizados. ❤️
      </div>
    </>
  )
}
