
import { useEffect, useMemo, useState } from 'react'
import { Plus, Search, Pencil, Trash2 } from 'lucide-react'
import PageTitle from './PageTitle'
import Modal from './Modal'
import { supabase } from '../supabase'

export default function CrudPage({
  table,
  title,
  eyebrow,
  description,
  fields,
  columns,
  searchKeys = ['nome'],
  emptyText
}) {
  const [items, setItems] = useState([])
  const [query, setQuery] = useState('')
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({})
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function load() {
    const { data, error } = await supabase
      .from(table)
      .select('*')
      .order('created_at', { ascending: false })

    if (error) setError(error.message)
    else setItems(data || [])
  }

  useEffect(() => {
    load()
  }, [table])

  const filtered = useMemo(() => {
    return items.filter(item =>
      searchKeys.some(key =>
        String(item[key] || '')
          .toLowerCase()
          .includes(query.toLowerCase())
      )
    )
  }, [items, query, searchKeys])

  function openNew() {
    setEditing(null)

    setForm(
      Object.fromEntries(
        fields.map(field => [
          field.name,
          field.type === 'number' ? '0' : ''
        ])
      )
    )

    setError('')
    setModal(true)
  }

  function openEdit(item) {
    setEditing(item)

    setForm(
      Object.fromEntries(
        fields.map(field => [
          field.name,
          item[field.name] ?? ''
        ])
      )
    )

    setError('')
    setModal(true)
  }

  async function save(e) {
    e.preventDefault()
    setBusy(true)
    setError('')

    const payload = Object.fromEntries(
      fields.map(field => [
        field.name,
        form[field.name] === ''
          ? null
          : field.type === 'number'
            ? Number(form[field.name])
            : form[field.name]
      ])
    )

    const result = editing
      ? await supabase
          .from(table)
          .update(payload)
          .eq('id', editing.id)
      : await supabase
          .from(table)
          .insert(payload)

    setBusy(false)

    if (result.error) {
      setError(result.error.message)
      return
    }

    setModal(false)
    load()
  }

  async function remove(item) {
    if (!confirm(
      `Excluir "${item[searchKeys[0]] || 'este registro'}"?`
    )) return

    const { error } = await supabase
      .from(table)
      .delete()
      .eq('id', item.id)

    if (error) alert(error.message)
    else load()
  }

  return (
    <>
      <PageTitle
        eyebrow={eyebrow}
        title={title}
        description={description}
        action={
          <button className="primary-button" onClick={openNew}>
            <Plus size={17} />
            Novo cadastro
          </button>
        }
      />

      <section className="panel">
        <div className="table-toolbar">
          <div className="search-box">
            <Search size={17} />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder={`Buscar ${title.toLowerCase()}…`}
            />
          </div>

          <span className="count-label">
            {filtered.length} registro(s)
          </span>
        </div>

        {error && !modal && (
          <div className="error-message">{error}</div>
        )}

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {columns.map(col => (
                  <th key={col.label}>{col.label}</th>
                ))}
                <th className="actions-cell">Ações</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map(item => (
                <tr key={item.id}>
                  {columns.map(col => (
                    <td key={col.label}>
                      {col.render
                        ? col.render(item)
                        : (item[col.key] ?? '—')}
                    </td>
                  ))}

                  <td className="actions-cell">
                    <button
                      className="table-action"
                      onClick={() => openEdit(item)}
                      title="Editar"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      className="table-action danger"
                      onClick={() => remove(item)}
                      title="Excluir"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}

              {!filtered.length && (
                <tr>
                  <td
                    colSpan={columns.length + 1}
                    className="empty-state"
                  >
                    {emptyText ||
                      'Nenhum cadastro encontrado. Que tal adicionar o primeiro?'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {modal && (
        <Modal
          title={
            editing
              ? `Editar ${title.toLowerCase()}`
              : `Novo ${title.toLowerCase()}`
          }
          onClose={() => setModal(false)}
        >
          <form onSubmit={save} className="form-grid">
            {fields.map(field => (
              <label
                key={field.name}
                className={field.wide ? 'wide' : ''}
              >
                {field.label}

                {field.type === 'textarea' ? (
                  <textarea
                    value={form[field.name] || ''}
                    required={field.required}
                    onChange={e =>
                      setForm({
                        ...form,
                        [field.name]: e.target.value
                      })
                    }
                  />
                ) : (
                  <input
                    type={field.type || 'text'}
                    step={
                      field.type === 'number'
                        ? '0.01'
                        : undefined
                    }
                    value={form[field.name] ?? ''}
                    required={field.required}
                    onChange={e =>
                      setForm({
                        ...form,
                        [field.name]: e.target.value
                      })
                    }
                    placeholder={field.placeholder || ''}
                  />
                )}
              </label>
            ))}

            {error && (
              <div className="error-message wide">
                {error}
              </div>
            )}

            <div className="form-actions wide">
              <button
                type="button"
                className="soft-button"
                onClick={() => setModal(false)}
              >
                Cancelar
              </button>

              <button
                className="primary-button"
                disabled={busy}
              >
                {busy ? 'Salvando…' : 'Salvar cadastro'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}
