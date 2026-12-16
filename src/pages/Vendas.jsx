
import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import PageTitle from '../components/PageTitle'
import Modal from '../components/Modal'
import { supabase } from '../supabase'

const money = v =>
  Number(v || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  })

export default function Vendas() {
  const [rows, setRows] = useState([])
  const [clients, setClients] = useState([])
  const [products, setProducts] = useState([])
  const [open, setOpen] = useState(false)
  const [client, setClient] = useState('')
  const [product, setProduct] = useState('')
  const [qty, setQty] = useState('1')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function load() {
    const [v, c, p] = await Promise.all([
      supabase.from('vendas')
        .select('*, clientes(nome)')
        .order('created_at', { ascending: false }),
      supabase.from('clientes')
        .select('id,nome')
        .order('nome'),
      supabase.from('produtos')
        .select('id,nome,preco_venda,quantidade')
        .order('nome')
    ])

    if (v.error) setError(v.error.message)
    else setRows(v.data || [])

    setClients(c.data || [])
    setProducts(p.data || [])
  }

  useEffect(() => {
    load()
  }, [])

  const chosen = products.find(p => String(p.id) === product)

  async function save(e) {
    e.preventDefault()
    setBusy(true)
    setError('')

    const n = Number(qty)
    const total = n * Number(chosen?.preco_venda || 0)

    if (!chosen || n <= 0) {
      setError('Selecione um produto e uma quantidade válida.')
      setBusy(false)
      return
    }

    if (Number(chosen.quantidade) < n) {
      setError('Estoque insuficiente para essa venda.')
      setBusy(false)
      return
    }

    const { data, error } = await supabase
      .from('vendas')
      .insert({
        cliente_id: client || null,
        total,
        status: 'concluida'
      })
      .select()
      .single()

    if (error) {
      setError(error.message)
      setBusy(false)
      return
    }

    const item = await supabase.from('venda_itens').insert({
      venda_id: data.id,
      produto_id: chosen.id,
      quantidade: n,
      preco_unitario: chosen.preco_venda,
      subtotal: total
    })

    if (item.error) {
      setError(item.error.message)
      setBusy(false)
      return
    }

    const stock = await supabase
      .from('produtos')
      .update({
        quantidade: Number(chosen.quantidade) - n
      })
      .eq('id', chosen.id)

    if (stock.error) {
      setError(stock.error.message)
      setBusy(false)
      return
    }

    setBusy(false)
    setOpen(false)
    setQty('1')
    setProduct('')
    load()
  }

  return (
    <>
      <PageTitle
        eyebrow="CAIXA DA LOJA"
        title="Vendas"
        description="Registre as vendas e acompanhe o histórico."
        action={
          <button
            className="primary-button"
            onClick={() => {
              setError('')
              setOpen(true)
            }}
          >
            <Plus size={17} />
            Nova venda
          </button>
        }
      />

      <section className="panel">
        <div className="table-toolbar">
          <b>Histórico de vendas</b>
          <span className="count-label">
            {rows.length} venda(s)
          </span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Venda</th>
                <th>Cliente</th>
                <th>Data</th>
                <th>Status</th>
                <th>Total</th>
              </tr>
            </thead>

            <tbody>
              {rows.map(r => (
                <tr key={r.id}>
                  <td>#{r.id}</td>
                  <td>{r.clientes?.nome || 'Consumidor final'}</td>
                  <td>
                    {new Date(r.created_at).toLocaleDateString('pt-BR')}
                  </td>
                  <td>
                    <span className="status-pill">
                      {r.status || 'concluída'}
                    </span>
                  </td>
                  <td>{money(r.total)}</td>
                </tr>
              ))}

              {!rows.length && (
                <tr>
                  <td colSpan="5" className="empty-state">
                    Nenhuma venda registrada ainda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {open && (
        <Modal
          title="Registrar venda"
          onClose={() => setOpen(false)}
        >
          <form className="form-grid" onSubmit={save}>
            <label className="wide">
              Cliente (opcional)
              <select
                value={client}
                onChange={e => setClient(e.target.value)}
              >
                <option value="">Consumidor final</option>
                {clients.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.nome}
                  </option>
                ))}
              </select>
            </label>

            <label className="wide">
              Produto
              <select
                required
                value={product}
                onChange={e => setProduct(e.target.value)}
              >
                <option value="">Selecione um produto</option>
                {products.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.nome} — estoque: {p.quantidade} — {money(p.preco_venda)}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Quantidade
              <input
                type="number"
                min="1"
                step="1"
                required
                value={qty}
                onChange={e => setQty(e.target.value)}
              />
            </label>

            <div className="total-preview">
              <small>Total da venda</small>
              <strong>
                {money(Number(qty || 0) * Number(chosen?.preco_venda || 0))}
              </strong>
            </div>

            {error && (
              <div className="error-message wide">{error}</div>
            )}

            <div className="form-actions wide">
              <button
                type="button"
                className="soft-button"
                onClick={() => setOpen(false)}
              >
                Cancelar
              </button>

              <button className="primary-button" disabled={busy}>
                {busy ? 'Salvando…' : 'Confirmar venda'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}
