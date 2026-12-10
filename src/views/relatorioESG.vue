<template>
  <div class="pagina">
    <h1 class="titulo-pagina">Relatório Ambiental ESG</h1>
    <p class="subtitulo-pagina">{{ condominio || 'Condomínio não identificado' }}</p>
    <div class="esg-filtros">
      <button v-for="periodo in periodos" :key="periodo" :class="{ativo: periodoSelecionado === periodo}"
      @click="periodoSelecionado = periodo">{{ periodo }}
  </button>
  <span class="esg-painel">Painel ESG</span>
    </div>

    <div class="esg-indicadores">
      <div class="esg-indicador">
        <p>Total de Resíduos Triados (Kg)</p>
        <h2>{{ dados.totalResiduos  ?? 'Sem dados'}}</h2>
      </div>

      <div class="esg-indicador">
        <p>Pontos distribuidos</p>
        <h2>{{ dados.pontosDistribuidos ?? 'Sem dados' }}</h2>
      </div>

      <div class="esg-indicador">
        <p>Economia de carbono</p>
        <h2>{{dados.economiaCarbono ?? 'Sem dados'}}</h2>
      </div>
    </div>

    <div class="esg-conteudo">
      <div class="esg-grafico">
        <h3 class="cartao-titulo">Resíduos por tipo de material</h3>
        <div v-if="residuosTipo.length > 0" class="esg-grafico-conteudo">
          <div class="esg-legenda">
            <div v-for="residuo in residuosTipo" :key="residuo.tipo" class="esg-legenda-item">
              <span>{{residuo.tipo}}</span>
              <strong>{{residuo.quantidade}} Kg</strong>
            </div>
          </div>
        </div>

        <div v-else class="esg-sem-dados">
          <i class="fa-solid fa-chart-pie"></i>
          <p>Ainda não existem dados de reciclagem disponíveis nesse período</p>
        </div>
      </div>

      <div class="esg-card-relatorio">
        <p>Consulte os resultados ambientais do seu condomínio</p>
        <button class="botao-principal" disabled>Gerar relatório completo em PDF</button>
        <small>Disponível quando houver dados registrados</small>
      </div>
    </div>
  </div>
</template>

<script >
export default{
  name: 'RelatorioESG',

  data(){
    return {
      condominio: null,
      periodos: ['semana', 'mês', 'ano'],
      periodoSelecionado: '',
      dados: {
        totalResiduos: null,
        pontosDistribuidos: null,
        economiaCarbono: null
      },
      residuosTipo: []
    }
  }
  }
</script>

