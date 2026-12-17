<template>
  <section class="ranking-pagina">

    <!-- CABEÇALHO -->
    <div class="ranking-cabecalho">
      <div>
        <h1 class="titulo-pagina">
          Ranking do Condomínio
        </h1>

        <p class="subtitulo-pagina">
          Acompanhe sua contribuição para um futuro
          mais sustentável.
        </p>
      </div>

      <div class="ranking-trofeu">
        <i class="bi bi-trophy-fill"></i>
      </div>
    </div>

    <!-- AVISO DE DEMONSTRAÇÃO -->
    <div v-if="MODO_DEMO" class="ranking-aviso">
      <i class="bi bi-info-circle"></i>

      <span>
        Moradores ilustrativos para demonstração.
        Seus pontos são calculados pelos descartes registrados.
      </span>
    </div>

    <!-- INFORMAÇÕES -->
    <div class="ranking-informacoes">

      <div class="ranking-info-item">
        <i class="bi bi-calendar3"></i>

        <div>
          <span>Período</span>
          <strong>Classificação geral</strong>
        </div>
      </div>

      <div class="ranking-info-item">
        <i class="bi bi-people-fill"></i>

        <div>
          <span>Participantes</span>

          <strong>
            {{ totalMoradores }}
            {{ totalMoradores === 1 ? 'morador' : 'moradores' }}
          </strong>
        </div>
      </div>

      <div class="ranking-info-item ranking-condominio">
        <i class="bi bi-buildings"></i>

        <div>
          <span>Condomínio</span>

          <strong>
            {{ condominio || 'Não informado' }}
          </strong>
        </div>
      </div>

    </div>

    <!-- CONTEÚDO -->
    <div v-if="ranking.length" class="ranking-grade">

      <!-- PÓDIO -->
      <article class="ranking-cartao ranking-cartao-podio">

        <div class="ranking-titulo-cartao">

          <div class="ranking-icone-titulo">
            <i class="bi bi-award-fill"></i>
          </div>

          <div>
            <h2>Destaques do ranking</h2>
            <p>Conheça os líderes da reciclagem.</p>
          </div>

        </div>

        <div class="ranking-podio">

          <div
            v-for="morador in podio"
            :key="morador.posicao"
            class="ranking-podio-item"
            :class="morador.classe"
          >

            <div class="ranking-coroa">
              <i
                v-if="morador.posicao === 1"
                class="bi bi-trophy-fill"
              ></i>
            </div>

            <div class="ranking-avatar-container">

              <div class="ranking-avatar-podio">

                <img
                  v-if="morador.foto"
                  :src="morador.foto"
                  alt="Foto do morador"
                />

                <span v-else>
                  {{ morador.nome ? iniciais(morador.nome) : '—' }}
                </span>

              </div>

              <span class="ranking-medalha">
                {{ morador.posicao }}º
              </span>

            </div>

            <h3>
              {{ morador.nome || 'Sem participante' }}
            </h3>

            <span class="ranking-apartamento">
              {{
                morador.apartamento
                  ? `Apto ${morador.apartamento}`
                  : '—'
              }}
            </span>

            <strong class="ranking-pontos-podio">
              {{
                morador.pontos !== undefined
                  ? formatarPontos(morador.pontos)
                  : '—'
              }}
            </strong>

            <span class="ranking-legenda-pontos">
              pontos
            </span>

            <span
              v-if="morador.souEu"
              class="ranking-badge-voce"
            >
              Você
            </span>

            <div class="ranking-base-podio">
              {{ morador.posicao }}º
            </div>

          </div>

        </div>

        <div class="ranking-mensagem-podio">
          <i class="bi bi-stars"></i>

          <p>
            Cada material reciclado é um passo para
            transformar nossa comunidade.
          </p>
        </div>

      </article>

      <!-- CLASSIFICAÇÃO -->
      <article class="ranking-cartao">

        <div class="ranking-titulo-cartao">

          <div class="ranking-icone-titulo">
            <i class="bi bi-list-ol"></i>
          </div>

          <div>
            <h2>Classificação</h2>
            <p>Desempenho dos moradores.</p>
          </div>

        </div>

        <div class="ranking-tabela">

          <div class="ranking-tabela-cabecalho">
            <span>POS.</span>
            <span>MORADOR</span>
            <span>PONTOS</span>
          </div>

          <div
            v-for="morador in classificacao"
            :key="morador.id"
            class="ranking-linha"
            :class="{ 'ranking-linha-voce': morador.souEu }"
          >

            <strong class="ranking-posicao">
              {{ morador.posicao }}º
            </strong>

            <div class="ranking-morador">

              <div class="ranking-avatar-lista">

                <img
                  v-if="morador.foto"
                  :src="morador.foto"
                  alt="Foto do morador"
                />

                <span v-else>
                  {{ iniciais(morador.nome) }}
                </span>

              </div>

              <div class="ranking-morador-dados">

                <div class="ranking-nome">

                  <strong>
                    {{ morador.nome }}
                  </strong>

                  <span
                    v-if="morador.souEu"
                    class="ranking-badge-voce"
                  >
                    Você
                  </span>

                </div>

                <small v-if="morador.apartamento">
                  Apto {{ morador.apartamento }}
                </small>

              </div>

            </div>

            <div class="ranking-pontos-lista">

              <strong>
                {{ formatarPontos(morador.pontos) }}
              </strong>

              <small>pts</small>

            </div>

          </div>

          <p
            v-if="!classificacao.length"
            class="ranking-sem-classificacao"
          >
            Todos os participantes estão no pódio.
          </p>

        </div>

      </article>

    </div>

    <!-- ESTADO SEM DADOS -->
    <article v-else class="ranking-cartao ranking-vazio">

      <i class="bi bi-bar-chart"></i>

      <h2>Ranking indisponível</h2>

      <p>
        A classificação será exibida quando os dados
        dos moradores estiverem disponíveis.
      </p>

    </article>

    <!-- MINHA POSIÇÃO -->
    <article
      v-if="minhaPosicao"
      class="ranking-minha-posicao"
    >

      <div class="ranking-titulo-cartao">

        <div class="ranking-icone-titulo">
          <i class="bi bi-person-fill"></i>
        </div>

        <div>
          <h2>Minha posição</h2>
          <p>Acompanhe seu desempenho individual.</p>
        </div>

      </div>

      <div class="ranking-minha-grade">

        <div class="ranking-meu-perfil">

          <div class="ranking-minha-foto">

            <img
              v-if="usuario?.foto"
              :src="usuario.foto"
              alt="Sua foto de perfil"
            />

            <span v-else>
              {{ iniciais(minhaPosicao.nome) }}
            </span>

          </div>

          <div>

            <h3>{{ minhaPosicao.nome }}</h3>

            <p>
              {{ condominio || 'Morador' }}
            </p>

            <span class="ranking-badge-voce">
              Seu desempenho
            </span>

          </div>

        </div>

        <div class="ranking-estatistica">

          <span>Posição atual</span>

          <strong>
            {{ minhaPosicao.posicao }}º
          </strong>

        </div>

        <div class="ranking-estatistica">

          <span>Seus pontos</span>

          <strong>
            {{ formatarPontos(minhaPosicao.pontos) }}
          </strong>

        </div>

        <div class="ranking-estatistica">

          <span>Classificação</span>

          <strong>
            Top {{ percentualTop }}%
          </strong>

        </div>

      </div>

      <div class="ranking-progresso">

        <div class="ranking-progresso-texto">

          <span v-if="minhaPosicao.posicao > 1">

            <i class="bi bi-graph-up-arrow"></i>

            Faltam

            <strong>
              {{ formatarPontos(pontosParaSubir) }} pontos
            </strong>

            para superar a posição anterior.

          </span>

          <span v-else>
            <i class="bi bi-trophy-fill"></i>
            Parabéns! Você está liderando o ranking.
          </span>

          <strong>
            {{ Math.floor(progresso) }}%
          </strong>

        </div>

        <div
          class="ranking-barra"
          role="progressbar"
          :aria-valuenow="Math.floor(progresso)"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-label="Progresso para superar a posição anterior"
        >

          <div
            class="ranking-barra-preenchimento"
            :style="{ width: `${progresso}%` }"
          ></div>

        </div>

      </div>

    </article>

    <!-- BANNER -->
    <div class="ranking-banner">

      <div class="ranking-banner-icone">
        <i class="bi bi-recycle"></i>
      </div>

      <div class="ranking-banner-texto">

        <span>JUNTOS PELO PLANETA</span>

        <h2>Recicle. Ganhe. Transforme.</h2>

        <p>
          Pequenas atitudes geram grandes mudanças.
          Continue reciclando e fazendo a diferença.
        </p>

      </div>

      <i class="bi bi-globe-americas ranking-banner-decoracao"></i>

    </div>

  </section>
</template>

<script>
export default {
  name: 'Ranking',

  // ESTADOS DO COMPONENTE

  data() {
    return {
      usuario: null,

      historico: [],

      MODO_DEMO: import.meta.env.DEV,

      // Moradores ilustrativos para demonstração.

      moradoresDemo: [
        {
          id: 'demo-1',
          nome: 'Ana Costa',
          apartamento: '302',
          pontos: 2450
        },
        {
          id: 'demo-2',
          nome: 'Lucas Alves',
          apartamento: '104',
          pontos: 2180
        },
        {
          id: 'demo-3',
          nome: 'Marina Lima',
          apartamento: '205',
          pontos: 1960
        },
        {
          id: 'demo-4',
          nome: 'Pedro Souza',
          apartamento: '401',
          pontos: 1780
        },
        {
          id: 'demo-5',
          nome: 'Julia Ribeiro',
          apartamento: '203',
          pontos: 1520
        },
        {
          id: 'demo-6',
          nome: 'Rafael Martins',
          apartamento: '102',
          pontos: 1380
        },
        {
          id: 'demo-7',
          nome: 'Gabriel Santos',
          apartamento: '105',
          pontos: 1120
        },
        {
          id: 'demo-8',
          nome: 'Beatriz Oliveira',
          apartamento: '204',
          pontos: 980
        },
        {
          id: 'demo-9',
          nome: 'Matheus Silva',
          apartamento: '301',
          pontos: 850
        }
      ]
    }
  },

  // PROPRIEDADES COMPUTADAS

  computed: {

    // Condomínio do usuário logado.

    condominio() {
      return (
        this.usuario?.nomeCondominio ||
        this.usuario?.condominio ||
        ''
      )
    },

    // Classificação dinâmica dos moradores.

    ranking() {
      if (!this.usuario?.email || !this.condominio) {
        return []
      }

      const moradores = new Map()

      const emailAtual = this.normalizar(
        this.usuario.email
      )

      const condominioAtual = this.normalizar(
        this.condominio
      )

      // Adiciona os moradores fictícios apenas
      // no ambiente de desenvolvimento.

      if (this.MODO_DEMO) {
        this.moradoresDemo.forEach(morador => {
          moradores.set(morador.id, {
            ...morador,
            souEu: false
          })
        })
      }

      // Adiciona o usuário logado.
      // Sua pontuação será calculada pelo histórico.

      moradores.set(emailAtual, {
        id: emailAtual,

        email: emailAtual,

        nome: this.usuario.nome || 'Usuário',

        apartamento: this.usuario.apartamento || '',

        foto: this.usuario.foto || '',

        pontos: 0,

        souEu: true
      })

      // Percorre os descartes registrados
      // pela tela inicial.

      this.historico.forEach(registro => {
        const email = this.normalizar(
          registro.usuarioEmail
        )

        const local = this.normalizar(
          registro.local
        )

        // Ignora registros sem usuário identificado
        // ou pertencentes a outro condomínio.

        if (!email || local !== condominioAtual) {
          return
        }

        const pontos = Number(registro.pontos)

        // Validação da pontuação.

        if (!Number.isFinite(pontos) || pontos < 0) {
          return
        }

        // Adiciona outros moradores que possuem
        // descartes registrados no mesmo condomínio.

        if (!moradores.has(email)) {
          moradores.set(email, {
            id: email,

            email,

            nome: registro.usuarioNome || 'Morador',

            apartamento: registro.apartamento || '',

            foto: registro.foto || '',

            pontos: 0,

            souEu: email === emailAtual
          })
        }

        // Acumula os pontos de cada descarte.

        moradores.get(email).pontos += pontos
      })

      // Ordena do maior para o menor número de pontos.

      return Array.from(moradores.values())
        .sort((a, b) =>
          b.pontos - a.pontos ||
          a.nome.localeCompare(b.nome, 'pt-BR') ||
          a.id.localeCompare(b.id)
        )
        .map((morador, index) => ({
          ...morador,
          posicao: index + 1
        }))
    },

    // Pódio: segundo, primeiro e terceiro lugar.

    podio() {
      return [
        {
          ...this.ranking[1],
          posicao: 2,
          classe: 'prata'
        },
        {
          ...this.ranking[0],
          posicao: 1,
          classe: 'ouro'
        },
        {
          ...this.ranking[2],
          posicao: 3,
          classe: 'bronze'
        }
      ]
    },

    // Participantes abaixo do pódio.

    classificacao() {
      return this.ranking.slice(3)
    },

    // Total de participantes.

    totalMoradores() {
      return this.ranking.length
    },

    // Posição atual do usuário logado.

    minhaPosicao() {
      return this.ranking.find(
        morador => morador.souEu
      )
    },

    // Percentual de classificação.

    percentualTop() {
      if (!this.minhaPosicao || !this.totalMoradores) {
        return null
      }

      return Math.ceil(
        this.minhaPosicao.posicao /
        this.totalMoradores * 100
      )
    },

    // Pontos necessários para superar
    // o participante anterior.

    pontosParaSubir() {
      if (!this.minhaPosicao) {
        return 0
      }

      const indice = this.minhaPosicao.posicao - 1

      if (indice === 0) {
        return 0
      }

      const anterior = this.ranking[indice - 1]

      if (!anterior) {
        return 0
      }

      return Math.max(
        0,
        anterior.pontos - this.minhaPosicao.pontos + 1
      )
    },

    // Progresso para alcançar a próxima posição.

    progresso() {
      if (!this.minhaPosicao) {
        return 0
      }

      const indice = this.minhaPosicao.posicao - 1

      if (indice === 0) {
        return 100
      }

      const anterior = this.ranking[indice - 1]

      if (!anterior) {
        return 0
      }

      return Math.max(
        0,
        Math.min(
          100,
          this.minhaPosicao.pontos /
          (anterior.pontos + 1) * 100
        )
      )
    }
  },

  // MÉTODOS DO COMPONENTE

  methods: {

    // Padroniza os dados para comparação.

    normalizar(valor) {
      return String(valor || '')
        .trim()
        .toLowerCase()
    },

    // Leitura segura do localStorage.

    ler(chave, padrao) {
      try {
        return JSON.parse(
          localStorage.getItem(chave)
        ) ?? padrao
      } catch {
        return padrao
      }
    },

    // Carrega o usuário e o histórico de descartes
    // compartilhado com a tela inicial.

    carregarDados() {
      this.usuario = this.ler(
        'usuarioLogado',
        null
      )

      const dados = this.ler(
        'recompensas',
        {}
      )

      this.historico = Array.isArray(dados?.historico)
        ? dados.historico
        : []
    },

    // Formata a pontuação no padrão brasileiro.

    formatarPontos(pontos) {
      return new Intl.NumberFormat(
        'pt-BR'
      ).format(pontos)
    },

    // Retorna as iniciais do nome do morador.

    iniciais(nome) {
      return String(nome || 'Usuário')
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(parte =>
          parte.charAt(0).toUpperCase()
        )
        .join('')
    }
  },

  // INICIALIZAÇÃO DO COMPONENTE

  mounted() {
    this.carregarDados()

    // Atualização dos dados do usuário.

    window.addEventListener(
      'usuario-atualizado',
      this.carregarDados
    )

    // Atualização após registrar um descarte
    // na tela inicial.

    window.addEventListener(
      'recompensas-atualizadas',
      this.carregarDados
    )

    // Atualização dos dados entre abas.

    window.addEventListener(
      'storage',
      this.carregarDados
    )

    // Atualização ao retornar para a página.

    window.addEventListener(
      'focus',
      this.carregarDados
    )
  },

  // LIMPEZA DOS EVENTOS

  beforeUnmount() {
    window.removeEventListener(
      'usuario-atualizado',
      this.carregarDados
    )

    window.removeEventListener(
      'recompensas-atualizadas',
      this.carregarDados
    )

    window.removeEventListener(
      'storage',
      this.carregarDados
    )

    window.removeEventListener(
      'focus',
      this.carregarDados
    )
  }
}
</script>