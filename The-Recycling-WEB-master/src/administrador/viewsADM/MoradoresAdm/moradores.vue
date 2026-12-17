<template>
  <div class="adm-moradores">

    <div class="adm-cabecalho-moradores">
      <div>
        <h1>Gestão de Moradores</h1>
        <p>Gerencie os moradores cadastrados no condomínio.</p>
      </div>
    </div>

    <div class="adm-indicadores-moradores">

      <div class="adm-card-morador">
        <span>Total de moradores</span>
        <strong>{{ moradores.length }}</strong>
      </div>

      <div class="adm-card-morador">
        <span>Moradores ativos</span>
        <strong>{{ ativos }}</strong>
      </div>

      <div class="adm-card-morador">
        <span>Moradores inativos</span>
        <strong>{{ inativos }}</strong>
      </div>

    </div>

    <div class="adm-lista-moradores">

      <div class="adm-lista-topo">
        <div>
          <h2>Moradores cadastrados</h2>
          <p>Consulte os dados dos moradores.</p>
        </div>

        <input
          v-model="pesquisa"
          type="text"
          placeholder="Pesquisar morador..."
          class="adm-pesquisa"
        />
      </div>

      <div class="adm-tabela-container">

        <table class="adm-tabela">

          <thead>
            <tr>
              <th>Nome</th>
              <th>E-mail</th>
              <th>Condomínio</th>
              <th>Situação</th>
              <th>Ação</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="morador in moradoresFiltrados" :key="morador.email">

              <td>{{ morador.nome }}</td>
              <td>{{ morador.email }}</td>
              <td>{{ morador.condominio || 'Não informado' }}</td>

              <td>
                <span
                  :class="morador.ativo ? 'adm-status-ativo' : 'adm-status-inativo'"
                >
                  {{ morador.ativo ? 'Ativo' : 'Inativo' }}
                </span>
              </td>

              <td>
                <button
                  class="adm-botao-visualizar"
                  @click="moradorSelecionado = morador"
                >
                  Visualizar
                </button>
              </td>

            </tr>

            <tr v-if="moradoresFiltrados.length === 0">
              <td colspan="5" class="adm-vazio">
                Nenhum morador encontrado.
              </td>
            </tr>

          </tbody>

        </table>

      </div>

    </div>

    <div v-if="moradorSelecionado" class="adm-modal-fundo">
      <div class="adm-modal">

        <h2>Dados do morador</h2>

        <p><strong>Nome:</strong> {{ moradorSelecionado.nome }}</p>
        <p><strong>E-mail:</strong> {{ moradorSelecionado.email }}</p>
        <p><strong>Condomínio:</strong> {{ moradorSelecionado.condominio || 'Não informado' }}</p>

        <button
          class="adm-botao-fechar"
          @click="moradorSelecionado = null"
        >
          Fechar
        </button>

      </div>
    </div>

  </div>
</template>

<script>
 import './styleMoradores.css'
export default {
  name: 'MoradoresADM',

  data() {
    return {
      pesquisa: '',
      moradorSelecionado: null,

      moradores: []
    }
  },

  computed: {
    moradoresFiltrados() {
      return this.moradores.filter(morador =>
        morador.nome.toLowerCase().includes(this.pesquisa.toLowerCase()) ||
        morador.email.toLowerCase().includes(this.pesquisa.toLowerCase())
      )
    },

    ativos() {
      return this.moradores.filter(morador => morador.ativo).length
    },

    inativos() {
      return this.moradores.filter(morador => !morador.ativo).length
    }
  },

  mounted() {
    const usuarios = JSON.parse(
      localStorage.getItem('usuariosCadastrados') || '[]'
    )

    this.moradores = usuarios
      .filter(usuario => (usuario.tipo || 'usuario') === 'usuario')
      .map(usuario => ({
        nome: usuario.nome,
        email: usuario.email,
        condominio: usuario.condominio || '',
        ativo: true
      }))
  }
}
</script>