
import CrudPage from '../components/CrudPage'

const money = v =>
  Number(v || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  })

export default function Produtos() {
  return (
    <CrudPage
      table="produtos"
      title="Produtos"
      eyebrow="CATÁLOGO DA LOJA"
      description="Cadastre materiais, preços e quantidades disponíveis."
      searchKeys={['nome', 'codigo', 'marca']}
      fields={[
        { name: 'nome', label: 'Nome do produto', required: true },
        { name: 'codigo', label: 'Código / SKU' },
        { name: 'categoria', label: 'Categoria' },
        { name: 'marca', label: 'Marca' },
        { name: 'unidade', label: 'Unidade (un, kg, m²...)' },
        {
          name: 'preco_custo',
          label: 'Preço de custo (R$)',
          type: 'number'
        },
        {
          name: 'preco_venda',
          label: 'Preço de venda (R$)',
          type: 'number',
          required: true
        },
        {
          name: 'quantidade',
          label: 'Quantidade em estoque',
          type: 'number'
        },
        {
          name: 'estoque_minimo',
          label: 'Estoque mínimo',
          type: 'number'
        },
        {
          name: 'descricao',
          label: 'Descrição',
          type: 'textarea',
          wide: true
        }
      ]}
      columns={[
        { label: 'Produto', key: 'nome' },
        { label: 'Código', key: 'codigo' },
        { label: 'Categoria', key: 'categoria' },
        { label: 'Estoque', key: 'quantidade' },
        {
          label: 'Preço',
          render: x => money(x.preco_venda)
        }
      ]}
    />
  )
}
