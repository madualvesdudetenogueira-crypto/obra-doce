
import CrudPage from '../components/CrudPage'

export default function Clientes() {
  return (
    <CrudPage
      table="clientes"
      title="Clientes"
      eyebrow="RELACIONAMENTO"
      description="Guarde os contatos de quem compra na sua loja."
      searchKeys={['nome', 'cpf_cnpj', 'telefone']}
      fields={[
        {
          name: 'nome',
          label: 'Nome completo / Razão social',
          required: true
        },
        { name: 'cpf_cnpj', label: 'CPF / CNPJ' },
        { name: 'telefone', label: 'Telefone' },
        { name: 'email', label: 'E-mail' },
        {
          name: 'endereco',
          label: 'Endereço',
          wide: true
        },
        {
          name: 'observacoes',
          label: 'Observações',
          type: 'textarea',
          wide: true
        }
      ]}
      columns={[
        { label: 'Nome', key: 'nome' },
        { label: 'CPF / CNPJ', key: 'cpf_cnpj' },
        { label: 'Telefone', key: 'telefone' },
        { label: 'E-mail', key: 'email' }
      ]}
    />
  )
}
