<script setup>
import { useRoute } from 'vue-router'

import MenuLateral from './components/menuLateral.vue'
import Cabecalho from './components/cabecalho.vue'
import MenuLateralADM from './administrador/componentsADM/MenuLateralADM.vue'

const rota = useRoute()
</script>

<template>
  <!-- Login -->
  <div v-if="rota.path === '/login'">
    <RouterView />
  </div>

  <!-- Administrador -->
  <div v-else-if="rota.path.startsWith('/administrador')" class="aplicacao">
    <MenuLateralADM />

    <div class="conteudo">
      <main class="pagina">
        <RouterView />
      </main>
    </div>
  </div>

  <!-- Morador -->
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