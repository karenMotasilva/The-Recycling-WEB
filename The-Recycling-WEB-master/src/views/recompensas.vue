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
  ]
}

export default {
  name: 'Recompensas',

  data() {
    return {
      usuario: {},
      recompensas: [],
      historico: [],
      resgates: [],
      mensagem: '',
      tipoMensagem: 'sucesso'
    }
  },

  computed: {
    emailAtual() {
      return this.normalizar(this.usuario.email)
    },

    saldoPontos() {
      if (!this.emailAtual) return 0

      const pontosGanhos = this.historico.reduce(
        (total, item) => total + (Number(item.pontos) || 0),
        0
      )

      const pontosUtilizados = this.resgates.reduce(
        (total, item) => total + (Number(item.pontosGastos) || 0),
        0
      )

      return Math.max(0, pontosGanhos - pontosUtilizados)
    },

    saldoFormato() {
      return this.saldoPontos.toLocaleString('pt-BR')
    }
  },

  methods: {
    normalizar(valor) {
      return String(valor || '').trim().toLowerCase()
    },

    ler(chave, padrao) {
      try {
        return JSON.parse(localStorage.getItem(chave)) ?? padrao
      } catch {
        return padrao
      }
    },

    carregarDados() {
      this.usuario = this.ler('usuarioLogado', {})

      let dados = this.ler('recompensas', null)

      if (!dados) {
        dados = {
          recompensas: dadosIniciais.recompensas,
          historico: [],
          resgates: []
        }

        localStorage.setItem(
          'recompensas',
          JSON.stringify(dados)
        )
      }

      this.recompensas = Array.isArray(dados.recompensas)
        ? dados.recompensas
        : dadosIniciais.recompensas

      const email = this.emailAtual

      this.historico = Array.isArray(dados.historico)
        ? dados.historico.filter(item =>
            this.normalizar(item.usuarioEmail) === email
          )
        : []

      this.resgates = Array.isArray(dados.resgates)
        ? dados.resgates.filter(item =>
            this.normalizar(item.usuarioEmail) === email
          )
        : []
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
      if (!this.emailAtual) {
        this.mensagem = 'Entre na sua conta para resgatar uma recompensa.'
        this.tipoMensagem = 'erro'
        return
      }

      if (!recompensa.ativo) {
        return
      }

      if (this.saldoPontos < recompensa.pontosNecessarios) {
        this.mensagem = 'Você não possui pontos suficientes!'
        this.tipoMensagem = 'erro'
        return
      }

      const confirmar = window.confirm(
        `Deseja resgatar ${recompensa.titulo}?`
      )

      if (!confirmar) return

      try {
        const dados = this.ler('recompensas', {})

        const resgatesAtuais = Array.isArray(dados.resgates)
          ? dados.resgates
          : []

        const novoResgate = {
          id: crypto.randomUUID(),
          recompensaId: recompensa.id,
          titulo: recompensa.titulo,
          pontosGastos: Number(recompensa.pontosNecessarios),
          data: new Date().toLocaleDateString('pt-BR'),
          criadoEm: new Date().toISOString(),
          usuarioEmail: this.emailAtual,
          usuarioNome: this.usuario.nome || 'Morador'
        }

        localStorage.setItem(
          'recompensas',
          JSON.stringify({
            ...dados,
            resgates: [...resgatesAtuais, novoResgate]
          })
        )

        this.carregarDados()

        window.dispatchEvent(
          new Event('recompensas-atualizadas')
        )

        this.mensagem = 'Recompensa resgatada com sucesso!'
        this.tipoMensagem = 'sucesso'
      } catch {
        this.mensagem = 'Não foi possível realizar o resgate.'
        this.tipoMensagem = 'erro'
      }
    }
  },

  mounted() {
    this.carregarDados()

    window.addEventListener('storage', this.carregarDados)
    window.addEventListener('focus', this.carregarDados)
    window.addEventListener('usuario-atualizado', this.carregarDados)
    window.addEventListener('recompensas-atualizadas', this.carregarDados)
  },

  beforeUnmount() {
    window.removeEventListener('storage', this.carregarDados)
    window.removeEventListener('focus', this.carregarDados)
    window.removeEventListener('usuario-atualizado', this.carregarDados)
    window.removeEventListener('recompensas-atualizadas', this.carregarDados)
  }
}
</script>