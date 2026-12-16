
import CrudPage from '../components/CrudPage'

export default function Categorias() {
  return (
    <CrudPage
      table="categorias"
      title="Categorias"
      eyebrow="ORGANIZAÇÃO"
      description="Separe os materiais por tipo para encontrar tudo rapidinho."
      fields={[
        {
          name: 'nome',
          label: 'Nome da categoria',
          required: true
        },
        {
          name: 'descricao',
          label: 'Descrição',
          type: 'textarea',
          wide: true
        }
      ]}
      columns={[
        { label: 'Categoria', key: 'nome' },
        { label: 'Descrição', key: 'descricao' }
      ]}
    />
  )
}
