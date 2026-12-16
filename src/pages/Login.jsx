
import { useState } from 'react'
import { Mail, LockKeyhole, Hammer } from 'lucide-react'
import { supabase } from '../supabase'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    })

    if (error) {
      setError('Não foi possível entrar. Confira seu e-mail e senha.')
    }

    setBusy(false)
  }

  return (
    <main className="login-screen">
      <div className="login-decoration decor-one">✿</div>
      <div className="login-decoration decor-two">⌂</div>

      <section className="login-card">
        <div className="login-brand">
          <div className="brand-mark large">⌂</div>
          <span className="eyebrow">SUA LOJA, MAIS ORGANIZADA</span>
          <h1>ObraDoce</h1>
          <p>Materiais para construir sonhos.</p>
        </div>

        <form onSubmit={submit} className="login-form">
          <label>
            E-mail
            <div className="input-icon">
              <Mail size={18} />
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="seuemail@loja.com"
              />
            </div>
          </label>

          <label>
            Senha
            <div className="input-icon">
              <LockKeyhole size={18} />
              <input
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Sua senha"
              />
            </div>
          </label>

          {error && (
            <div className="error-message">{error}</div>
          )}

          <button
            className="primary-button full"
            disabled={busy}
          >
            {busy ? 'Entrando…' : 'Entrar na minha loja'}
            <Hammer size={17} />
          </button>
        </form>

        <small className="login-foot">
          Feito com carinho para sua loja ❤️
        </small>
      </section>
    </main>
  )
}
