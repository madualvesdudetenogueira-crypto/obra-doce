
import CrudPage from '../components/CrudPage'

export default function Fornecedores() {
  return (
    <CrudPage
      table="fornecedores"
      title="Fornecedores"
      eyebrow="PARCEIROS DA LOJA"
      description="Organize os contatos de quem fornece seus materiais."
      searchKeys={['nome', 'cnpj', 'telefone']}
      fields={[
        {
          name: 'nome',
          label: 'Nome / Razão social',
          required: true
        },
        { name: 'cnpj', label: 'CNPJ' },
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
        { label: 'Fornecedor', key: 'nome' },
        { label: 'CNPJ', key: 'cnpj' },
        { label: 'Telefone', key: 'telefone' },
        { label: 'E-mail', key: 'email' }
      ]}
    />
  )
}
