
<template>
  <header class="cabecalho">
    <div class="informacoes-condominio">
      <h3>{{ usuario.nomeCondominio }}</h3>
      <p>Bem-vindo ao The Recycling!</p>
    </div>

    <div class="informacoes-usuario">
      <i class="bi bi-person-circle"></i>

      <div>
        <strong>{{ usuario.nome }}</strong>
        <span>{{ usuario.tipoUsuario }}</span>
      </div>
    </div>
  </header>
</template>
<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const usuario = ref({
  nome: 'Usuário',
  tipoUsuario: 'Moradora',
  nomeCondominio: 'Condomínio Jardim das Flores'
})


function atualizarUsuario() {
  const dados = localStorage.getItem('usuarioLogado')

  if (dados) {
    usuario.value = JSON.parse(dados)
  } else {
    usuario.value = {
      nome: 'Usuário',
      tipoUsuario: 'Moradora',
      nomeCondominio: 'Condomínio Jardim das Flores'
    }
  }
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
