<template>
  <div class="pagina">

    <!-- Cabeçalho da página -->
    <div class="recompensas-cabecalho">
      <h1>Recompensas & Histórico</h1>
      <p>Transforme seus pontos em benefícios</p>
    </div>

    <!-- Mensagem que informa se a ação foi um sucesso ou erro -->
    <div v-if="mensagem" class="recompensas-mensagem" :class="tipoMensagem">
      {{ mensagem }}

      <!-- Botão para fechar a mensagem -->
      <button @click="mensagem = ''">X</button>
    </div>

    <!-- Cartão que apresenta o saldo atual de pontos -->
    <div class="recompensas-saldo">
      <div class="saldo-conteudo">

        <div class="saldo-icone">
          <i class="bi bi-gift"></i>
        </div>

        <div>
          <span>Saldo de pontos</span>

          <!-- Exibe o saldo calculado -->
          <h2>{{ saldoFormato }} pontos</h2>
        </div>

      </div>

      <p>Recicle. Ganhe. Transforme.</p>
    </div>

    <!-- Seção de recompensas disponíveis -->
    <div class="recompensas-secao">
      <h2>Recompensas disponíveis</h2>

      <!-- Aparece quando não existem recompensas cadastradas -->
      <div v-if="recompensas.length === 0">Nenhuma recompensa disponível.</div>

      <!-- Lista de recompensas -->
      <div v-else class="recompensas-lista">

        <!-- Percorre todas as recompensas cadastradas -->
        <article v-for="recompensa in recompensas" :key="recompensa.id" class="recompensa-card">
          <!-- Banner com informações da recompensa -->
          <div class="recompensa-banner" :class="'banner-' + recompensa.tipo">
            <div>
              <h3>{{ recompensa.titulo }}</h3>
              <p>{{ recompensa.categoria }}</p>
              <span>{{ recompensa.pontosNecessarios }} pontos</span>
            </div>

            <!-- Ícone definido de acordo com o tipo -->
            <div class="recompensa-icone">
              <i :class="iconeRecompensa(recompensa.tipo)"></i>
            </div>

          </div>

          <!-- Botão para realizar o resgate -->
          <button class="botao-resgatar" :disabled="!recompensa.ativo || saldoPontos < recompensa.pontosNecessarios"
            @click="resgatarRecompensa(recompensa)">
            {{saldoPontos < recompensa.pontosNecessarios ? 'Pontos insuficientes' : 'Resgatar recompensa' }}
          </button>

        </article>

      </div>
    </div>

    <!-- Seção do histórico de descartes -->
    <div class="historico-recompensas">

      <div class="historico-cabecalho">

        <div>
          <h2>Histórico de descartes</h2>
          <p>Acompanhe seus descartes e pontos conquistados!</p>
        </div>

        <!-- Quantidade de registros encontrados -->
        <span>{{ historico.length }} registros</span>

      </div>

      <!-- Tabela com os descartes realizados -->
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

            <!-- Exibe cada registro do histórico -->
            <tr v-for="item in historico" :key="item.id">
              <td>{{ item.data }}</td>
              <td>{{ item.local }}</td>
              <td>{{ item.peso }} kg</td>
              <td>{{ item.pontos }}</td>
            </tr>

            <!-- Mensagem quando não existem descartes -->
            <tr v-if="historico.length === 0">
              <td colspan="4">Nenhum descarte registrado. </td>
            </tr>

          </tbody>

        </table>
      </div>

    </div>

  </div>
</template>

<script>

// Dados iniciais utilizados quando ainda não existem
// recompensas salvas no localStorage.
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

  // Variáveis utilizadas pela página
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

  // Propriedades calculadas automaticamente pelo Vue
  computed: {
    // Obtém o e-mail do usuário e padroniza o texto
    emailAtual() {
      return this.normalizar(this.usuario.email)
    },

    // Calcula o saldo disponível:
    // pontos conquistados menos pontos utilizados.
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

      // Impede que o saldo fique negativo
      return Math.max(0, pontosGanhos - pontosUtilizados)
    },

    // Formata o saldo para o padrão brasileiro
    saldoFormato() {
      return this.saldoPontos.toLocaleString('pt-BR')
    }
  },

  methods: {

    // Remove espaços e transforma o texto em letras minúsculas.
    // Isso facilita a comparação dos e-mails.
    normalizar(valor) {
      return String(valor || '').trim().toLowerCase()
    },

    // Busca informações no localStorage.
    // Se não encontrar os dados ou ocorrer um erro,
    // retorna o valor padrão informado.
    ler(chave, padrao) {
      try {
        return JSON.parse(localStorage.getItem(chave)) ?? padrao
      } catch {
        return padrao
      }
    },

    // Carrega os dados do usuário, recompensas,
    // histórico de descartes e resgates.
    carregarDados() {

      // Recupera o usuário que está logado
      this.usuario = this.ler('usuarioLogado', {})

      // Recupera as recompensas salvas
      let dados = this.ler('recompensas', null)

      // Se ainda não houver dados, cria a estrutura inicial
      if (!dados) {
        dados = {
          recompensas: dadosIniciais.recompensas,
          historico: [],
          resgates: []
        }

        localStorage.setItem('recompensas', JSON.stringify(dados))
      }

      // Verifica se a lista de recompensas é válida
      this.recompensas = Array.isArray(dados.recompensas)
        ? dados.recompensas
        : dadosIniciais.recompensas

      // Identifica o e-mail do usuário atual
      const email = this.emailAtual

      // Filtra o histórico para mostrar somente
      // os descartes realizados pelo usuário logado
      this.historico = Array.isArray(dados.historico)
        ? dados.historico.filter(item =>
            this.normalizar(item.usuarioEmail) === email
          )
        : []

      // Filtra os resgates pelo e-mail do usuário
      // para não misturar os pontos de outras contas
      this.resgates = Array.isArray(dados.resgates)
        ? dados.resgates.filter(item =>
            this.normalizar(item.usuarioEmail) === email
          )
        : []
    },

    // Define o ícone de cada categoria de recompensa
    iconeRecompensa(tipo) {
      const icones = {
        supermercado: 'bi bi-cart4',
        farmacia: 'bi bi-capsule',
        lanchonete: 'bi bi-shop',
        energia: 'bi bi-lightning-charge'
      }

      // Caso o tipo não esteja cadastrado,
      // utiliza o ícone padrão de presente
      return icones[tipo] || 'bi bi-gift'
    },

    // Realiza o resgate de uma recompensa
    resgatarRecompensa(recompensa) {

      // Verifica se existe um usuário logado
      if (!this.emailAtual) {
        this.mensagem = 'Entre na sua conta para resgatar uma recompensa.'
        this.tipoMensagem = 'erro'
        return
      }

      // Verifica se a recompensa está ativa
      if (!recompensa.ativo) {
        return
      }

      // Verifica se o usuário possui pontos suficientes
      if (this.saldoPontos < recompensa.pontosNecessarios) {
        this.mensagem = 'Você não possui pontos suficientes!'
        this.tipoMensagem = 'erro'
        return
      }

      // Solicita confirmação antes de realizar o resgate
      const confirmar = window.confirm(
        `Deseja resgatar ${recompensa.titulo}?`
      )

      if (!confirmar) return

      try {

        // Recupera os dados atuais do localStorage
        const dados = this.ler('recompensas', {})

        // Recupera a lista de resgates existentes
        const resgatesAtuais = Array.isArray(dados.resgates)
          ? dados.resgates
          : []

        // Cria um novo registro de resgate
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

        // Salva os dados anteriores junto com o novo resgate
        localStorage.setItem(
          'recompensas',
          JSON.stringify({
            ...dados,
            resgates: [...resgatesAtuais, novoResgate]
          })
        )

        // Atualiza as informações exibidas na tela
        this.carregarDados()

        // Avisa outras páginas que houve uma atualização
        window.dispatchEvent(
          new Event('recompensas-atualizadas')
        )

        // Exibe mensagem de sucesso
        this.mensagem = 'Recompensa resgatada com sucesso!'
        this.tipoMensagem = 'sucesso'

      } catch {

        // Exibe mensagem caso ocorra algum erro no resgate
        this.mensagem = 'Não foi possível realizar o resgate.'
        this.tipoMensagem = 'erro'

      }
    }
  },

  // Executado quando a página é carregada
  mounted() {

    // Carrega os dados iniciais
    this.carregarDados()

    // Atualiza os dados quando o localStorage muda
    window.addEventListener('storage', this.carregarDados)

    // Atualiza quando o usuário retorna à página
    window.addEventListener('focus', this.carregarDados)

    // Atualiza quando os dados do usuário são alterados
    window.addEventListener('usuario-atualizado', this.carregarDados)

    // Atualiza quando ocorre alguma alteração nas recompensas
    window.addEventListener('recompensas-atualizadas', this.carregarDados)
  },

  // Executado antes de sair da página
  beforeUnmount() {

    // Remove os eventos para evitar atualizações desnecessárias
    window.removeEventListener('storage', this.carregarDados)

    window.removeEventListener('focus', this.carregarDados)

    window.removeEventListener('usuario-atualizado', this.carregarDados)

    window.removeEventListener('recompensas-atualizadas', this.carregarDados)
  }
}
</script>