<template>
  <div class="pagina relatorio-esg-admin" ref="inicio">
    <div class="esg-cabecalho">
      <div>
        <h1 class="titulo-pagina">Relatório Ambiental (ESG)</h1>
        <p class="subtitulo-pagina">
          {{ condominio || 'Condomínio não identificado' }}
          • {{ periodoSelecionado }}
        </p>
      </div>

      <button class="esg-painel" @click="irParaPainel">
        <i class="fa-solid fa-chart-line"></i>
        Painel ESG
        <i class="fa-solid fa-arrow-down"></i>
      </button>
    </div>

    <div class="esg-filtros">
      <button
        v-for="periodo in periodos"
        :key="periodo"
        :class="{ ativo: periodoSelecionado === periodo }"
        @click="alterarPeriodo(periodo)"
      >
        {{ periodo }}
      </button>
    </div>

    <div class="esg-indicadores" ref="indicadores">
      <div class="esg-indicador">
        <div class="indicador-icone">
          <i class="fa-solid fa-recycle"></i>
        </div>
        <p>Total de Resíduos Triados (kg)</p>
        <h2>{{ dados.totalResiduos ?? 'Sem dados' }}</h2>
        <small>Todos os moradores</small>
      </div>

      <div class="esg-indicador">
        <div class="indicador-icone">
          <i class="fa-solid fa-award"></i>
        </div>
        <p>Pontos Distribuídos</p>
        <h2>{{ dados.pontosDistribuidos ?? 'Sem dados' }}</h2>
        <small>Pontuação geral do condomínio</small>
      </div>

      <div class="esg-indicador">
        <div class="indicador-icone">
          <i class="fa-solid fa-leaf"></i>
        </div>
        <p>Economia de Carbono (kgCO₂)</p>
        <h2>{{ dados.economiaCarbono ?? 'Sem dados' }}</h2>
        <small>Estimativa ambiental</small>
      </div>
    </div>

    <div class="esg-conteudo">
      <div class="esg-grafico">
        <div class="grafico-cabecalho">
          <h3>Resíduos por tipo</h3>
          <span>Peso triado</span>
        </div>

        <div
          v-if="residuosTipo.length && totalResiduosGrafico > 0"
          class="esg-grafico-conteudo"
        >
          <div class="grafico-rosca" :style="graficoEstilo">
            <div class="grafico-centro">
              <strong>{{ totalResiduosGrafico }} kg</strong>
              <span>reciclados</span>
            </div>
          </div>

          <div class="esg-legenda">
            <div
              v-for="(residuo, index) in residuosTipo"
              :key="residuo.tipo"
              class="esg-legenda-item"
            >
              <div class="legenda-material">
                <span
                  class="legenda-cor"
                  :style="{
                    backgroundColor:
                      coresGrafico[index % coresGrafico.length]
                  }"
                ></span>

                <div>
                  <strong>{{ residuo.tipo }}</strong>
                  <small>{{ formatar(residuo.quantidade) }} kg</small>
                </div>
              </div>

              <strong>
                {{ percentualResiduo(residuo.quantidade) }}%
              </strong>
            </div>
          </div>
        </div>

        <div v-else class="esg-sem-dados">
          <i class="fa-solid fa-chart-pie"></i>
          <h3>Nenhum dado disponível</h3>
          <p>Não existem descartes registrados neste período.</p>
        </div>

        <p class="grafico-rodape">
          Materiais destinados à reciclagem por todos os moradores.
        </p>
      </div>

      <div class="esg-card-relatorio">
        <div class="relatorio-icone">
          <i class="fa-regular fa-file-pdf"></i>
        </div>

        <h3>Relatório geral do condomínio</h3>
        <p>Consulte os resultados ambientais de todos os moradores.</p>

        <div class="relatorio-detalhes">
          <span>Período: {{ periodoSelecionado }}</span>
          <strong>{{ condominio || 'Condomínio não identificado' }}</strong>
          <span>Moradores vinculados: {{ moradores.length }}</span>
        </div>

        <button
          class="botao-principal"
          :disabled="!temDados"
          @click="gerarRelatorio"
        >
          <i class="fa-regular fa-file-pdf"></i>
          Gerar Relatório Completo (PDF)
        </button>

        <small v-if="!temDados">
          Disponível quando houver registros no período.
        </small>
      </div>
    </div>

    <div class="esg-grafico esg-tabela-registros">
      <div class="grafico-cabecalho">
        <h3>Registros dos moradores</h3>
        <span>{{ registrosFiltrados.length }} registros</span>
      </div>

      <p v-if="!registrosFiltrados.length" class="esg-sem-dados">
        Nenhum registro encontrado neste período.
      </p>

      <div v-else class="esg-tabela-scroll">
        <table class="esg-tabela">
          <thead>
            <tr>
              <th>Morador</th>
              <th>Material</th>
              <th>Peso</th>
              <th>Pontos</th>
              <th>Data</th>
            </tr>
          </thead>

          <tbody>
            <tr
              v-for="registro in registrosFiltrados"
              :key="registro.id || registro.usuarioEmail + registro.data + registro.tipoResiduo"
            >
              <td>{{ registro.usuarioNome || 'Morador' }}</td>
              <td>{{ registro.tipoResiduo }}</td>
              <td>{{ formatar(registro.peso) }} kg</td>
              <td>{{ formatar(registro.pontos || 0) }}</td>
              <td>{{ dataRegistro(registro).toLocaleDateString('pt-BR') }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <p v-if="mensagem" class="esg-sem-dados">
      {{ mensagem }}
    </p>
  </div>
</template>

<script>
import { jsPDF } from 'jspdf'
import './styleRelatorio.css'

const FATOR_CO2_ESTIMADO = 0.5

export default {
  name: 'RelatorioESGAdmin',

  data() {
    return {
      usuario: {},
      condominio: null,
      moradores: [],
      registros: [],
      mensagem: '',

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

      const emailsMoradores = new Set(
        this.moradores.map(item =>
          String(item.email || '').trim().toLowerCase()
        )
      )

      return this.registros.filter(item => {
        const email = String(item.usuarioEmail || '')
          .trim()
          .toLowerCase()

        if (!emailsMoradores.has(email)) return false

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
      }).sort((a, b) =>
        this.dataRegistro(b) - this.dataRegistro(a)
      )
    },

    dados() {
      const residuos = this.registrosFiltrados.reduce(
        (total, item) => total + Number(item.peso || 0),
        0
      )

      const pontos = this.registrosFiltrados.reduce(
        (total, item) => total + Number(item.pontos || 0),
        0
      )

      return {
        totalResiduos: residuos > 0
          ? this.formatar(residuos)
          : null,

        pontosDistribuidos: this.registrosFiltrados.length
          ? this.formatar(pontos)
          : null,

        economiaCarbono: residuos > 0
          ? this.formatar(residuos * FATOR_CO2_ESTIMADO)
          : null
      }
    },

    residuosTipo() {
      const agrupamento = {}

      this.registrosFiltrados.forEach(item => {
        const tipo = item.tipoResiduo

        if (!tipo) return

        agrupamento[tipo] =
          (agrupamento[tipo] || 0) + Number(item.peso || 0)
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
        (total, item) => total + item.quantidade,
        0
      )
    },

    temDados() {
      return this.registrosFiltrados.length > 0
    },

    graficoEstilo() {
      if (!this.totalResiduosGrafico) return {}

      let inicio = 0

      const fatias = this.residuosTipo.map((item, index) => {
        const percentual =
          item.quantidade / this.totalResiduosGrafico * 100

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
    ler(chave, padrao) {
      try {
        return JSON.parse(localStorage.getItem(chave)) ?? padrao
      } catch {
        return padrao
      }
    },

    normalizar(valor) {
      return String(valor || '').trim().toLowerCase()
    },

    carregarDados() {
      this.mensagem = ''

      this.usuario = this.ler('usuarioLogado', {})

      const tipo = this.normalizar(
        this.usuario.tipo || this.usuario.perfil
      )

      if (!['administrador', 'adm'].includes(tipo)) {
        this.mensagem = 'Não foi possível identificar o perfil administrativo'
        return
      }

      this.condominio =
        this.usuario.condominio ||
        this.usuario.nomeCondominio ||
        null

      if (!this.condominio) {
        this.mensagem = 'O administrador não possui condomínio vinculado.'
        this.moradores = []
        this.registros = []
        return
      }

      const usuarios = this.ler('usuariosCadastrados', [])

      this.moradores = usuarios.filter(item => {
        const tipoUsuario = this.normalizar(item.tipo)

        const mesmoCondominio =
          this.normalizar(item.condominio) ===
          this.normalizar(this.condominio)

        return (
          mesmoCondominio &&
          ['usuario', 'morador'].includes(tipoUsuario)
        )
      })

      const armazenamento = this.ler('recompensas', {})

      const historico = Array.isArray(armazenamento.historico)
        ? armazenamento.historico
        : []

      this.registros = historico.filter(item =>
        item.tipoResiduo &&
        Number(item.peso) > 0 &&
        Number.isFinite(Number(item.peso)) &&
        item.usuarioEmail
      )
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
        Number(quantidade) / this.totalResiduosGrafico * 100
      ).toFixed(0)
    },

    gerarRelatorio() {
      if (!this.temDados) return

      const pdf = new jsPDF()
      let y = 20

      const adicionarTexto = (texto, tamanho = 10) => {
        pdf.setFontSize(tamanho)

        const linhas = pdf.splitTextToSize(String(texto), 170)

        if (y + linhas.length * 6 > 280) {
          pdf.addPage()
          y = 20
        }

        pdf.text(linhas, 20, y)
        y += linhas.length * 6 + 2
      }

      adicionarTexto('THE RECYCLING', 18)
      adicionarTexto('RELATORIO AMBIENTAL ESG', 15)
      adicionarTexto('Relatorio geral do condominio', 11)
      adicionarTexto(`Condominio: ${this.condominio}`)
      adicionarTexto(`Periodo: ${this.periodoSelecionado}`)
      adicionarTexto(
        `Data de geracao: ${new Date().toLocaleDateString('pt-BR')}`
      )

      y += 5
      adicionarTexto('INDICADORES AMBIENTAIS', 13)
      adicionarTexto(`Total de residuos: ${this.dados.totalResiduos} kg`)
      adicionarTexto(`Pontos distribuidos: ${this.dados.pontosDistribuidos}`)
      adicionarTexto(
        `Economia estimada de carbono: ${this.dados.economiaCarbono} kgCO2`
      )
      adicionarTexto(
        'Observacao: estimativa calculada com fator provisorio de 0,5 kgCO2 por kg de residuo.',
        9
      )

      y += 5
      adicionarTexto('RESIDUOS POR TIPO', 13)

      this.residuosTipo.forEach(item => {
        adicionarTexto(
          `${item.tipo}: ${this.formatar(item.quantidade)} kg`
        )
      })

      y += 5
      adicionarTexto('REGISTROS DOS MORADORES', 13)

      this.registrosFiltrados.forEach(item => {
        const data = this.dataRegistro(item)
          .toLocaleDateString('pt-BR')

        adicionarTexto(
          `${data} - ${item.usuarioNome || 'Morador'} - ` +
          `${item.tipoResiduo} - ${this.formatar(item.peso)} kg - ` +
          `${this.formatar(item.pontos || 0)} pontos`,
          9
        )
      })

      const nomeArquivo = String(this.condominio)
        .replace(/[^a-zA-Z0-9_-]/g, '_')

      pdf.save(`Relatorio_ESG_Geral_${nomeArquivo}.pdf`)
    }
  },

  mounted() {
    this.carregarDados()

    window.addEventListener('storage', this.carregarDados)
    window.addEventListener('recompensas-atualizadas', this.carregarDados)
    window.addEventListener('usuario-atualizado', this.carregarDados)
    window.addEventListener('focus', this.carregarDados)
  },

  beforeUnmount() {
    window.removeEventListener('storage', this.carregarDados)
    window.removeEventListener('recompensas-atualizadas', this.carregarDados)
    window.removeEventListener('usuario-atualizado', this.carregarDados)
    window.removeEventListener('focus', this.carregarDados)
  }
}
</script>