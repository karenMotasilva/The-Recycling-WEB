<script setup>
import { useRoute } from 'vue-router'

import MenuLateral from './components/MenuLateral.vue'
import Cabecalho from './components/Cabecalho.vue'

const rota = useRoute()
</script>

<template>
  <div v-if="rota.path === '/login'">
    <RouterView />
  </div>

  <div v-else class="aplicacao">
    <MenuLateral />

    <div class="conteudo">
      <Cabecalho />

      <main class="pagina">
        <RouterView />
      </main>
    </div>
  </div>
</template>