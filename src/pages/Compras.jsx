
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

export default function Compras() {
  const [rows, setRows] = useState([])
  const [suppliers, setSuppliers] = useState([])
  const [products, setProducts] = useState([])
  const [supplier, setSupplier] = useState('')
  const [product, setProduct] = useState('')
  const [qty, setQty] = useState('1')
  const [cost, setCost] = useState('')
  const [open, setOpen] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function load() {
    const [a, b, c] = await Promise.all([
      supabase.from('compras')
        .select('*, fornecedores(nome)')
        .order('created_at', { ascending: false }),
      supabase.from('fornecedores')
        .select('id,nome')
        .order('nome'),
      supabase.from('produtos')
        .select('id,nome,quantidade,preco_custo')
        .order('nome')
    ])

    if (a.error) setError(a.error.message)
    else setRows(a.data || [])

    setSuppliers(b.data || [])
    setProducts(c.data || [])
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
    const unit = Number(cost || chosen?.preco_custo || 0)

    if (!chosen || n <= 0 || unit < 0) {
      setError('Confira produto, quantidade e custo.')
      setBusy(false)
      return
    }

    const { data, error } = await supabase
      .from('compras')
      .insert({
        fornecedor_id: supplier || null,
        total: n * unit,
        status: 'recebida'
      })
      .select()
      .single()

    if (error) {
      setError(error.message)
      setBusy(false)
      return
    }

    const item = await supabase.from('compra_itens').insert({
      compra_id: data.id,
      produto_id: chosen.id,
      quantidade: n,
      preco_unitario: unit,
      subtotal: n * unit
    })

    if (item.error) {
      setError(item.error.message)
      setBusy(false)
      return
    }

    const stock = await supabase
      .from('produtos')
      .update({
        quantidade: Number(chosen.quantidade || 0) + n,
        preco_custo: unit
      })
      .eq('id', chosen.id)

    if (stock.error) {
      setError(stock.error.message)
      setBusy(false)
      return
    }

    setBusy(false)
    setOpen(false)
    load()
  }

  return (
    <>
      <PageTitle
        eyebrow="REPOSIÇÃO"
        title="Compras"
        description="Registre a chegada de materiais e atualize o estoque."
        action={
          <button
            className="primary-button"
            onClick={() => {
              setError('')
              setOpen(true)
            }}
          >
            <Plus size={17} />
            Nova compra
          </button>
        }
      />

      <section className="panel">
        <div className="table-toolbar">
          <b>Histórico de compras</b>
          <span className="count-label">
            {rows.length} compra(s)
          </span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Compra</th>
                <th>Fornecedor</th>
                <th>Data</th>
                <th>Status</th>
                <th>Total</th>
              </tr>
            </thead>

            <tbody>
              {rows.map(r => (
                <tr key={r.id}>
                  <td>#{r.id}</td>
                  <td>{r.fornecedores?.nome || 'Não informado'}</td>
                  <td>
                    {new Date(r.created_at).toLocaleDateString('pt-BR')}
                  </td>
                  <td>
                    <span className="status-pill">
                      {r.status || 'recebida'}
                    </span>
                  </td>
                  <td>{money(r.total)}</td>
                </tr>
              ))}

              {!rows.length && (
                <tr>
                  <td colSpan="5" className="empty-state">
                    Nenhuma compra registrada ainda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {open && (
        <Modal
          title="Registrar compra"
          onClose={() => setOpen(false)}
        >
          <form className="form-grid" onSubmit={save}>
            <label className="wide">
              Fornecedor
              <select
                value={supplier}
                onChange={e => setSupplier(e.target.value)}
              >
                <option value="">Não informado</option>
                {suppliers.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.nome}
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
                    {p.nome} (estoque: {p.quantidade})
                  </option>
                ))}
              </select>
            </label>

            <label>
              Quantidade recebida
              <input
                type="number"
                min="1"
                required
                value={qty}
                onChange={e => setQty(e.target.value)}
              />
            </label>

            <label>
              Custo unitário (R$)
              <input
                type="number"
                min="0"
                step="0.01"
                value={cost}
                onChange={e => setCost(e.target.value)}
                placeholder={chosen?.preco_custo || '0,00'}
              />
            </label>

            <div className="total-preview wide">
              <small>Total da compra</small>
              <strong>
                {money(
                  Number(qty || 0) *
                  Number(cost || chosen?.preco_custo || 0)
                )}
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
                {busy ? 'Salvando…' : 'Confirmar compra'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}
