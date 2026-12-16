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
const FATOR_CO2_ESTIMADO = 0.5

export default {
  name: 'RelatorioESG',

  data() {
    return {
      condominio: null,
      usuario: {},
      registros: [],

      periodos: ['Semana', 'Mês', 'Ano'],
      periodoSelecionado: 'Semana',

      coresGrafico: [
        '#087F8C',
        '#45A5A8',
        '#65C1AD',
        '#A9D5D1'
      ]
    }
  },

  computed: {
    registrosFiltrados() {
    
  const agora = new Date()
  const emailAtual = String(this.usuario.email || '')
    .trim()
    .toLowerCase()

  if (!emailAtual) return []

  return this.registros.filter(item => {
    const emailRegistro = String(item.usuarioEmail || '')
      .trim()
      .toLowerCase()

    if (emailRegistro !== emailAtual) return false

    const data = this.dataRegistro(item)

    if (Number.isNaN(data.getTime())) return false

    if (this.periodoSelecionado === 'Semana') {
      const inicioSemana = new Date(agora)
      inicioSemana.setHours(0, 0, 0, 0)

      const dia = inicioSemana.getDay()
      const diferenca = dia === 0 ? 6 : dia - 1

      inicioSemana.setDate(
        inicioSemana.getDate() - diferenca
      )

      return data >= inicioSemana && data <= agora
    }

    if (this.periodoSelecionado === 'Mês') {
      return (
        data.getMonth() === agora.getMonth() &&
        data.getFullYear() === agora.getFullYear()
      )
    }

    if (this.periodoSelecionado === 'Ano') {
      return data.getFullYear() === agora.getFullYear()
    }

    return false
  })


      
    },

    dados() {
      const totalResiduos = this.registrosFiltrados.reduce(
        (total, item) => total + Number(item.peso || 0),
        0
      )

      const pontosDistribuidos = this.registrosFiltrados.reduce(
        (total, item) => total + Number(item.pontos || 0),
        0
      )

      return {
        totalResiduos: totalResiduos > 0
          ? this.formatar(totalResiduos)
          : null,

        pontosDistribuidos: this.registrosFiltrados.length
          ? this.formatar(pontosDistribuidos)
          : null,

        economiaCarbono: totalResiduos > 0
          ? this.formatar(
              totalResiduos * FATOR_CO2_ESTIMADO
            )
          : null
      }
    },

    residuosTipo() {
      const agrupamento = {}

      this.registrosFiltrados.forEach(item => {
        const tipo = item.tipoResiduo

        if (!tipo) return

        agrupamento[tipo] =
          (agrupamento[tipo] || 0) +
          Number(item.peso || 0)
      })

      return Object.entries(agrupamento)
        .map(([tipo, quantidade]) => ({
          tipo,
          quantidade
        }))
        .sort((a, b) => b.quantidade - a.quantidade)
    },

    totalResiduosGrafico() {
      return this.residuosTipo.reduce(
        (total, residuo) =>
          total + Number(residuo.quantidade || 0),
        0
      )
    },

    temDados() {
      return this.registrosFiltrados.length > 0
    },

    graficoEstilo() {
      if (this.totalResiduosGrafico <= 0) {
        return {}
      }

      let inicio = 0

      const fatias = this.residuosTipo.map(
        (residuo, index) => {
          const percentual =
            Number(residuo.quantidade) /
            this.totalResiduosGrafico * 100

          const fim = inicio + percentual

          const cor =
            this.coresGrafico[
              index % this.coresGrafico.length
            ]

          const fatia = `${cor} ${inicio}% ${fim}%`

          inicio = fim

          return fatia
        }
      )

      return {
        background: `conic-gradient(${fatias.join(', ')})`
      }
    }
  },

  methods: {
    ler(chave, padrao) {
      try {
        return JSON.parse(
          localStorage.getItem(chave)
        ) ?? padrao
      } catch {
        return padrao
      }
    },

    carregarDados() {
      this.usuario = this.ler('usuarioLogado', {})

      this.condominio =
        this.usuario.nomeCondominio ||
        this.usuario.condominio ||
        null

      const armazenamento = this.ler(
        'recompensas',
        {}
      )

      const historico = Array.isArray(armazenamento.historico)
        ? armazenamento.historico
        : []

      // Considera somente descartes com material e peso válidos.
      // Os registros demonstrativos antigos não possuem tipoResiduo.
      this.registros = historico.filter(item => {
        return (
          item.tipoResiduo &&
          Number(item.peso) > 0 &&
          Number.isFinite(Number(item.peso))
        )
      })
    },

    dataRegistro(item) {
      if (item.criadoEm) {
        const data = new Date(item.criadoEm)

        if (!Number.isNaN(data.getTime())) {
          return data
        }
      }

      const partes = String(item.data || '').split('/')

      if (partes.length !== 3) {
        return new Date(NaN)
      }

      return new Date(
        Number(partes[2]),
        Number(partes[1]) - 1,
        Number(partes[0])
      )
    },

    formatar(valor) {
      return Number(valor).toLocaleString('pt-BR', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
      })
    },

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
  },

  mounted() {
    this.carregarDados()

    window.addEventListener(
      'storage',
      this.carregarDados
    )

    window.addEventListener(
      'recompensas-atualizadas',
      this.carregarDados
    )

    window.addEventListener(
      'usuario-atualizado',
      this.carregarDados
    )

    window.addEventListener(
      'focus',
      this.carregarDados
    )
  },

  beforeUnmount() {
    window.removeEventListener('storage',this.carregarDados)

    window.removeEventListener('recompensas-atualizadas',this.carregarDados)

    window.removeEventListener('usuario-atualizado',this.carregarDados)

    window.removeEventListener('focus',this.carregarDados)
  }
}
</script>
<style>
    
</style>


