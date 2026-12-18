<template>

  <aside class="menu-lateral">

    <!-- Logo do projeto -->
    <div>
      <div class="teste">
        <img
          src="../assets/logo-marca.png"
          alt="Ícone The Recycling"
          class="logo-marca-Menu"
        />

        <img
          src="../assets/logo-nome.png"
          alt="The Recycling"
          class="logo-nome-Menu"
        />
      </div>
    </div>

    <!-- Links de navegação -->
    <nav class="navegacao">

      <RouterLink to="/inicio">
        <i class="bi bi-house"></i>
        Tela Inicial
      </RouterLink>

      <RouterLink to="/recompensas">
        <i class="bi bi-gift"></i>
        Recompensas
      </RouterLink>

      <RouterLink to="/ranking">
        <i class="bi bi-trophy"></i>
        Ranking
      </RouterLink>

      <RouterLink to="/relatorioESG">
        <i class="bi bi-leaf"></i>
        Relatório ESG
      </RouterLink>

      <RouterLink to="/perfil">
        <i class="bi bi-person"></i>
        Perfil
      </RouterLink>

    </nav>

    <!-- Rodapé do menu com opção de sair -->
    <div class="menu-rodape">
      <RouterLink to="/login" @click="sair">
        <i class="bi bi-box-arrow-right"></i>
        Sair
      </RouterLink>
    </div>

  </aside>

</template>

<script>
export default {
  name: 'MenuLateral',

  // Dados utilizados pelo componente
  data() {
    return {
      usuario: {
        nome: 'Usuário',
        tipoUsuario: 'Morador'
      }
    }
  },

  methods: {

    // Atualiza os dados do usuário com as informações salvas
    atualizarUsuario() {
      const dados = localStorage.getItem('usuarioLogado')

      if (dados) {
        this.usuario = JSON.parse(dados)
      } else {
        this.usuario = {
          nome: 'Usuário',
          tipoUsuario: 'Morador'
        }
      }
    },

    // Remove os dados do usuário ao sair da conta
    sair() {
      localStorage.removeItem('usuarioLogado')

      // Avisa os outros componentes sobre a alteração
      window.dispatchEvent(
        new Event('usuario-atualizado')
      )
    }
  },

  // Executado quando o menu é carregado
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
