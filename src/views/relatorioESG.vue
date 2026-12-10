<template>
  <div class="pagina" ref="inicio">
    <div class="esg-cabecalho">
      <div>
        <h1 class="titulo-pagina">Relatório Ambiental (ESG)</h1>
        <p class="subtitulo-pagina">
          {{ condominio || 'Condomínio não identificado' }}
          • {{ periodoSelecionado }}</p>
      </div>

      <button class="esg-painel" @click="irParaPainel">
        <i class="fa-solid fa-chart-line"></i>Painel ESG
        <i class="fa-solid fa-arrow-down"></i></button>
    </div>

    <div class="esg-filtros">
      <button v-for="periodo in periodos" :key="periodo" :class="{ ativo: periodoSelecionado === periodo }"
        @click="alterarPeriodo(periodo)"
      >{{ periodo }}</button>
    </div>

    
    <div class="esg-indicadores" ref="indicadores">
      <div class="esg-indicador">
        <div class="indicador-icone">
          <i class="fa-solid fa-recycle"></i>
        </div>

        <p>Total de Resíduos Triados (kg)</p>
        <h2>{{ dados.totalResiduos ?? 'Sem dados' }}</h2>
        <small>Materiais destinados à reciclagem</small>
      </div>

      <div class="esg-indicador">
        <div class="indicador-icone">
          <i class="fa-solid fa-award"></i>
        </div>

        <p>Pontos Distribuídos</p>
        <h2>{{ dados.pontosDistribuidos ?? 'Sem dados' }}</h2>
        <small>Pontuação gerada pela reciclagem</small>
      </div>

      <div class="esg-indicador">
        <div class="indicador-icone">
          <i class="fa-solid fa-leaf"></i>
        </div>

        <p>Economia de Carbono (kgCO₂)</p>
        <h2>{{ dados.economiaCarbono ?? 'Sem dados' }}</h2>
        <small>Impacto ambiental positivo</small>
      </div>
    </div>


    <div class="esg-conteudo">
      <div class="esg-grafico">
        <div class="grafico-cabecalho">
          <h3>Resíduos por tipo</h3>
          <span>Peso triado</span>
        </div>

        <div
          v-if="residuosTipo.length > 0 && totalResiduosGrafico > 0" class="esg-grafico-conteudo">
          <div class="grafico-rosca" :style="graficoEstilo">
            <div class="grafico-centro">
              <strong>{{ totalResiduosGrafico }} kg</strong>
              <span>reciclados</span>
            </div>
          </div>

          <div class="esg-legenda">
            <div v-for="(residuo, index) in residuosTipo" :key="residuo.tipo" class="esg-legenda-item">
              <div class="legenda-material">
                <span class="legenda-cor" :style="{backgroundColor:coresGrafico[index % coresGrafico.length]}"
                ></span>
                <div>
                  <strong>{{ residuo.tipo }}</strong>
                  <small>{{ residuo.quantidade }} kg</small>
                </div>
              </div>

              <strong>{{ percentualResiduo(residuo.quantidade) }}%</strong>
            </div>
          </div>
        </div>

        <div v-else class="esg-sem-dados">
          <i class="fa-solid fa-chart-pie"></i>
          <h3>Nenhum dado disponível</h3>
          <p>Ainda não existem dados de reciclagem disponíveis neste período.</p>
        </div>

        <p class="grafico-rodape">Materiais destinados à reciclagem.</p>
      </div>

    
      <div class="esg-card-relatorio">
        <div class="relatorio-icone">
          <i class="fa-regular fa-file-pdf"></i>
        </div>

        <h3>Seu impacto em relatório</h3>
        <p>Consulte os resultados ambientais do seu condomínio.</p>

        <div class="relatorio-detalhes">
          <span>Período selecionado: {{ periodoSelecionado }}</span>
          <strong>{{ condominio || 'Condomínio não identificado' }}</strong>
        </div>

        <button class="botao-principal" :disabled="!temDados" @click="gerarRelatorio">
          <i class="fa-regular fa-file-pdf"></i>
          Gerar Relatório Completo (PDF)
        </button>

        <small v-if="!temDados">Disponível quando houver dados registrados.</small>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'RelatorioESG',

  data() {
    return {
      condominio: null,

      periodos: ['Semana', 'Mês', 'Ano'],
      periodoSelecionado: 'Semana',

      dados: {
        totalResiduos: null,
        pontosDistribuidos: null,
        economiaCarbono: null
      },

      residuosTipo: [],

      coresGrafico: [
        '#087F8C',
        '#45A5A8',
        '#65C1AD',
        '#A9D5D1'
      ]
    }
  },


  computed: {
    totalResiduosGrafico() {
      return this.residuosTipo.reduce(
        (total, residuo) =>
          total + Number(residuo.quantidade || 0),
        0
      )
    },
    temDados() {
      return (
        this.dados.totalResiduos !== null ||
        this.dados.pontosDistribuidos !== null ||
        this.dados.economiaCarbono !== null ||
        this.residuosTipo.length > 0
      )
    },
    graficoEstilo() {
      if (this.totalResiduosGrafico <= 0) {
        return {}
      }
      let inicio = 0
      const fatias = this.residuosTipo.map((residuo, index) => {
        const percentual =
          Number(residuo.quantidade) /
          this.totalResiduosGrafico * 100

        const fim = inicio + percentual

        const cor =
          this.coresGrafico[index % this.coresGrafico.length]

        const fatia = `${cor} ${inicio}% ${fim}%`

        inicio = fim

        return fatia
      })
      return {
        background: `conic-gradient(${fatias.join(', ')})`
      }
    }
  },
  methods: {
    alterarPeriodo(periodo) {
      this.periodoSelecionado = periodo
    },
    irParaPainel() {
      this.$refs.indicadores?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      })
    },

    percentualResiduo(quantidade) {
      if (!this.totalResiduosGrafico) return 0

      return (
        Number(quantidade) /
        this.totalResiduosGrafico * 100
      ).toFixed(0)
    },

    gerarRelatorio() {
      if (!this.temDados) return

      alert('A geração do PDF será integrada posteriormente.')
    }
  }
}
</script>
<style>
    
</style>


