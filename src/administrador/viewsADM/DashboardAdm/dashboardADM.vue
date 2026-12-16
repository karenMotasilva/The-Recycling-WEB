<template>
  <div class="adm-dashboard">

    <div class="adm-boas-vindas">
      <div>
        <h1>Dashboard Administrativo</h1>
        <p>
          Acompanhe a gestão da reciclagem do condomínio.
        </p>
      </div>
    </div>

    <h2 class="adm-titulo">Visão geral</h2>

    <div class="adm-indicadores">

      <div class="adm-card">
        <h3>Moradores cadastrados</h3>
        <strong>{{ indicadores.moradores }}</strong>
      </div>

      <div class="adm-card">
        <h3>Resíduos reciclados</h3>
        <strong>{{ indicadores.residuos }} kg</strong>
      </div>

      <div class="adm-card">
        <h3>Pontos distribuídos</h3>
        <strong>{{ indicadores.pontos }}</strong>
      </div>

      <div class="adm-card">
        <h3>Recompensas disponíveis</h3>
        <strong>{{ indicadores.recompensas }}</strong>
      </div>

    </div>

    <div class="adm-atividades">

      <h2>Atividades recentes</h2>

      <p v-if="atividades.length === 0">
        Nenhuma atividade registrada até o momento.
      </p>

      <div v-else>
        <div
          v-for="(atividade, index) in atividades"
          :key="index"
          class="adm-atividade"
        >
          {{ atividade.descricao }}
        </div>
      </div>

    </div>

  </div>
</template>

<script>
import './styleDashboard.css'
export default {
  name: 'DashboardADM',

  data() {
    return {
      indicadores: {
        moradores: 48,
        residuos: 125,
        pontos: 3200,
        recompensas: 6
      },

      atividades: [
        {
          descricao: 'Novo registro de reciclagem adicionado.'
        },
        {
          descricao: 'Recompensa disponibilizada na plataforma.'
        },
        {
          descricao: 'Atualização dos pontos de reciclagem.'
        },
        {
          descricao: 'Cadastro de morador registrado.'
        }
      ]
    }
  }
}
</script>