
import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { supabase } from './supabase'

import Login from './pages/Login'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Produtos from './pages/Produtos'
import Categorias from './pages/Categorias'
import Clientes from './pages/Clientes'
import Fornecedores from './pages/Fornecedores'
import Vendas from './pages/Vendas'
import Compras from './pages/Compras'
import Estoque from './pages/Estoque'
import Relatorios from './pages/Relatorios'

export default function App() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!supabase) {
      setLoading(false)
      return
    }

    let active = true

    supabase.auth.getSession().then(({ data }) => {
      if (active) {
        setSession(data.session)
        setLoading(false)
      }
    })

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        if (active) {
          setSession(nextSession)
          setLoading(false)
        }
      }
    )

    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [])

  if (!supabase) {
    return (
      <div className="setup-screen">
        <div className="setup-card">
          <span className="brand-mark">✿</span>
          <h1>Falta configurar o Supabase</h1>
          <p>
            Crie o arquivo .env na pasta do projeto e preencha
            a URL e a chave pública do seu projeto Supabase.
            Depois reinicie o Vite.
          </p>
        </div>
      </div>
    )
  }

  if (loading) {
    return <div className="loading-screen">Preparando a loja… ❤️</div>
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            session
              ? <Navigate to="/" replace />
              : <Login />
          }
        />

        <Route
          element={
            session
              ? <Layout />
              : <Navigate to="/login" replace />
          }
        >
          <Route path="/" element={<Dashboard />} />
          <Route path="/produtos" element={<Produtos />} />
          <Route path="/categorias" element={<Categorias />} />
          <Route path="/clientes" element={<Clientes />} />
          <Route path="/fornecedores" element={<Fornecedores />} />
          <Route path="/vendas" element={<Vendas />} />
          <Route path="/compras" element={<Compras />} />
          <Route path="/estoque" element={<Estoque />} />
          <Route path="/relatorios" element={<Relatorios />} />
        </Route>

        <Route
          path="*"
          element={
            <Navigate to={session ? '/' : '/login'} replace />
          }
        />
      </Routes>
    </BrowserRouter>
  )
}
