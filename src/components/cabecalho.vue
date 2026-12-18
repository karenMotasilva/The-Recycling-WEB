
<template>
  <header class="cabecalho">

    <!-- Informações do condomínio -->
    <div class="informacoes-condominio">
      <h3>{{ usuario.nomeCondominio }}</h3>
      <p>Bem-vindo ao The Recycling!</p>
    </div>

    <!-- Informações do usuário logado -->
    <div class="informacoes-usuario">
      <i class="bi bi-person-circle"></i>

      <div>
        <strong>{{ usuario.nome }}</strong>
        <span>{{ usuario.tipoUsuario }}</span>
      </div>
    </div>

  </header>
</template>

<script>
export default {
  name: 'Cabecalho',

  // Dados utilizados pelo componente
  data() {
    return {
      usuario: {
        nome: 'Usuário',
        tipoUsuario: 'Moradora',
        nomeCondominio: 'Condomínio Jardim das Flores'
      }
    }
  },

  methods: {

    // Busca os dados do usuário no localStorage
    atualizarUsuario() {
      const dados = localStorage.getItem('usuarioLogado')

      if (dados) {
        this.usuario = JSON.parse(dados)
      } else {
        // Valores padrão caso não exista usuário logado
        this.usuario = {
          nome: 'Usuário',
          tipoUsuario: 'Morador',
          nomeCondominio: 'Condomínio Jardim das Flores'
        }
      }
    }
  },

  // Executado quando o componente é carregado
  mounted() {
    this.atualizarUsuario()

    // Escuta alterações nos dados do usuário
    window.addEventListener(
      'usuario-atualizado',
      this.atualizarUsuario
    )
  },

  // Remove o evento quando o componente é desmontado
  beforeUnmount() {
    window.removeEventListener(
      'usuario-atualizado',
      this.atualizarUsuario
    )
  }
}
</script>