<template>
  <div class="pagina">

    <div class="recompensas-cabecalho">
      <h1>Recompensas & Histórico</h1>
      <p>Transforme seus pontos em benefícios</p>
    </div>

    <div v-if="mensagem" class="recompensas-mensagem" :class="tipoMensagem">
      {{ mensagem }}
      <button @click="mensagem = ''">X</button>
    </div>

    <div class="recompensas-saldo">
      <div class="saldo-conteudo">
        <div class="saldo-icone">
          <i class="bi bi-gift"></i>
        </div>

        <div>
          <span>Saldo de pontos</span>
          <h2>{{ saldoFormato }} pontos</h2>
        </div>
      </div>

      <p>Recicle. Ganhe. Transforme.</p>
    </div>

    <div class="recompensas-secao">
      <h2>Recompensas disponíveis</h2>

      <div v-if="recompensas.length === 0">
        Nenhuma recompensa disponível.
      </div>

      <div v-else class="recompensas-lista">

        <article
          v-for="recompensa in recompensas"
          :key="recompensa.id"
          class="recompensa-card"
        >
          <div class="recompensa-banner" :class="'banner-' + recompensa.tipo">

            <div>
              <h3>{{ recompensa.titulo }}</h3>
              <p>{{ recompensa.categoria }}</p>
              <span>{{ recompensa.pontosNecessarios }} pontos</span>
            </div>

            <div class="recompensa-icone">
              <i :class="iconeRecompensa(recompensa.tipo)"></i>
            </div>

          </div>

          <button
            class="botao-resgatar"
            :disabled="!recompensa.ativo || saldoPontos < recompensa.pontosNecessarios"
            @click="resgatarRecompensa(recompensa)"
          >
            {{ saldoPontos < recompensa.pontosNecessarios ? 'Pontos insuficientes' : 'Resgatar recompensa' }}
          </button>

        </article>

      </div>
    </div>

    <div class="historico-recompensas">

      <div class="historico-cabecalho">
        <div>
          <h2>Histórico de descartes</h2>
          <p>Acompanhe seus descartes e pontos conquistados!</p>
        </div>

        <span>{{ historico.length }} registros</span>
      </div>

      <div class="historico-tabela">
        <table>
          <thead>
            <tr>
              <th>Data</th>
              <th>Local</th>
              <th>Peso</th>
              <th>Pontos</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="item in historico" :key="item.id">
              <td>{{ item.data }}</td>
              <td>{{ item.local }}</td>
              <td>{{ item.peso }} kg</td>
              <td>{{ item.pontos }}</td>
            </tr>

            <tr v-if="historico.length === 0">
              <td colspan="4">Nenhum descarte registrado.</td>
            </tr>
          </tbody>
        </table>
      </div>

    </div>

  </div>
</template>

<script>
const dadosIniciais = {
  saldoPontos: 1250,

  recompensas: [
    {
      id: 1,
      titulo: 'R$ 20 em vale-compra',
      categoria: 'Supermercado - Mercado Vila Rica',
      pontosNecessarios: 500,
      tipo: 'supermercado',
      ativo: true
    },
    {
      id: 2,
      titulo: 'Cupom de 10% de desconto',
      categoria: 'Farmácia - Farmácia Cavaleiro',
      pontosNecessarios: 150,
      tipo: 'farmacia',
      ativo: true
    },
    {
      id: 3,
      titulo: 'Combo X-burguer',
      categoria: 'Lanchonete - JSP Lanches',
      pontosNecessarios: 1500,
      tipo: 'lanchonete',
      ativo: true
    },
    {
      id: 4,
      titulo: 'Desconto de 25%',
      categoria: 'Energia - Maranguape Luz',
      pontosNecessarios: 750,
      tipo: 'energia',
      ativo: true
    }
  ],

  historico: [
    {
      id: 1,
      data: '08/10/2025',
      local: 'Condomínio Coabh',
      peso: 4,
      pontos: 25
    },
    {
      id: 2,
      data: '04/07/2026',
      local: 'Condomínio Nota 10',
      peso: 10,
      pontos: 100
    }
  ]
}

export default {
  name: 'Recompensas',

  data() {
    return {
      saldoPontos: 0,
      recompensas: [],
      historico: [],
      mensagem: '',
      tipoMensagem: 'sucesso'
    }
  },

  computed: {
    saldoFormato() {
      return this.saldoPontos.toLocaleString('pt-BR')
    }
  },

  methods: {
    carregarDados() {
      const dadosSalvos = localStorage.getItem('recompensas')

      const dados = dadosSalvos
        ? JSON.parse(dadosSalvos)
        : dadosIniciais

      this.saldoPontos = dados.saldoPontos
      this.recompensas = dados.recompensas
      this.historico = dados.historico

      this.salvarDados()
    },

    salvarDados() {
      const dados = {
        saldoPontos: this.saldoPontos,
        recompensas: this.recompensas,
        historico: this.historico
      }

      localStorage.setItem('recompensas', JSON.stringify(dados))
    },

    iconeRecompensa(tipo) {
      const icones = {
        supermercado: 'bi bi-cart4',
        farmacia: 'bi bi-capsule',
        lanchonete: 'bi bi-shop',
        energia: 'bi bi-lightning-charge'
      }

      return icones[tipo] || 'bi bi-gift'
    },

    resgatarRecompensa(recompensa) {
      if (this.saldoPontos < recompensa.pontosNecessarios) {
        this.mensagem = 'Você não possui pontos suficientes!'
        this.tipoMensagem = 'erro'
        return
      }

      const confirmar = window.confirm(
        `Deseja resgatar ${recompensa.titulo}?`
      )

      if (!confirmar) return

      this.saldoPontos -= recompensa.pontosNecessarios

      this.salvarDados()

      this.mensagem = 'Recompensa resgatada com sucesso!'
      this.tipoMensagem = 'sucesso'
    }
  },

  mounted() {
    this.carregarDados()
  }
}
</script>