
<template>

  <aside class="menu-lateral">
    <div>
      <div class="teste">
        <img src="../assets/logo-marca.png" alt="Ícone The Recycling" class="logo-marca-Menu" />
        
        <img src="../assets/logo-nome.png" alt="The Recycling" class="logo-nome-Menu" />
      </div>
    </div>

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

    <div class="menu-rodape">
      <RouterLink to="/login" @click="sair">
        <i class="bi bi-box-arrow-right"></i>
        Sair
      </RouterLink>
    </div>

  </aside>
</template>
<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const usuario = ref({
  nome: 'Usuário',
  tipoUsuario: 'Morador'
})


function atualizarUsuario() {
  const dados = localStorage.getItem('usuarioLogado')

  if (dados) {
    usuario.value = JSON.parse(dados)
  } else {
    usuario.value = {
      nome: 'Usuário',
      tipoUsuario: 'Morador'
    }
  }
}

function sair() {
  localStorage.removeItem('usuarioLogado')

  window.dispatchEvent(
    new Event('usuario-atualizado')
  )
}

onMounted(() => {
  atualizarUsuario()

  window.addEventListener(
    'usuario-atualizado',
    atualizarUsuario
  )
})

onUnmounted(() => {
  window.removeEventListener(
    'usuario-atualizado',
    atualizarUsuario
  )
})
</script>
