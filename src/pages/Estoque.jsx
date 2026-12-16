
import { useEffect, useState } from 'react'
import { AlertTriangle, Search } from 'lucide-react'
import PageTitle from '../components/PageTitle'
import { supabase } from '../supabase'

export default function Estoque() {
  const [rows, setRows] = useState([])
  const [q, setQ] = useState('')

  useEffect(() => {
    supabase
      .from('produtos')
      .select('*')
      .order('nome')
      .then(({ data }) => setRows(data || []))
  }, [])

  const filtered = rows.filter(x =>
    (x.nome || '').toLowerCase().includes(q.toLowerCase())
  )

  const low = rows.filter(
    x => Number(x.quantidade || 0) <= Number(x.estoque_minimo || 0)
  )

  return (
    <>
      <PageTitle
        eyebrow="CONTROLE DA LOJA"
        title="Estoque"
        description="Veja as quantidades disponíveis e identifique o que precisa de reposição."
      />

      <div className="notice-card">
        <AlertTriangle size={20} />

        <div>
          <b>{low.length} produto(s) precisam de atenção</b>
          <p>
            Itens iguais ou abaixo do estoque mínimo cadastrado.
          </p>
        </div>
      </div>

      <section className="panel">
        <div className="table-toolbar">
          <div className="search-box">
            <Search size={17} />

            <input
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder="Buscar produto…"
            />
          </div>

          <span className="count-label">
            {filtered.length} produto(s)
          </span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Produto</th>
                <th>Categoria</th>
                <th>Quantidade</th>
                <th>Estoque mínimo</th>
                <th>Situação</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map(p => {
                const isLow =
                  Number(p.quantidade || 0) <=
                  Number(p.estoque_minimo || 0)

                return (
                  <tr key={p.id}>
                    <td>{p.nome}</td>
                    <td>{p.categoria || '—'}</td>
                    <td>
                      <b>{p.quantidade ?? 0}</b> {p.unidade || 'un.'}
                    </td>
                    <td>{p.estoque_minimo ?? 0}</td>
                    <td>
                      <span
                        className={
                          isLow
                            ? 'stock-badge low'
                            : 'stock-badge ok'
                        }
                      >
                        {isLow ? 'Repor' : 'Disponível'}
                      </span>
                    </td>
                  </tr>
                )
              })}

              {!filtered.length && (
                <tr>
                  <td colSpan="5" className="empty-state">
                    Nenhum produto encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
