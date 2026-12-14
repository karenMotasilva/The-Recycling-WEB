<script setup>
import {
  ref,
  computed,
  onMounted,
  onUnmounted
} from 'vue'

// Identificação do usuário pelo login existente

const usuario = ref(null)

// Dados temporários para demonstração.
// Substituir pela API quando o backend web estiver disponível.

const MODO_DEMO = import.meta.env.DEV

const moradoresDemo = [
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

// Reservado para os dados reais da futura API.

const moradores = ref([])

function carregarUsuario() {
  try {
    const dados = localStorage.getItem('usuarioLogado')

    usuario.value = dados
      ? JSON.parse(dados)
      : null
  } catch {
    usuario.value = null
  }
}

onMounted(() => {
  carregarUsuario()

  window.addEventListener(
    'usuario-atualizado',
    carregarUsuario
  )

  window.addEventListener(
    'storage',
    carregarUsuario
  )
})

onUnmounted(() => {
  window.removeEventListener(
    'usuario-atualizado',
    carregarUsuario
  )

  window.removeEventListener(
    'storage',
    carregarUsuario
  )
})

// Formatação

function formatarPontos(pontos) {
  return new Intl.NumberFormat('pt-BR').format(pontos)
}

function iniciais(nome) {
  return String(nome || 'Usuário')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(parte => parte.charAt(0).toUpperCase())
    .join('')
}

// Lista de moradores

const ranking = computed(() => {
  const lista = MODO_DEMO
    ? [...moradoresDemo]
    : [...moradores.value]

  // Inclui o usuário logado na demonstração.
  // A pontuação de 1250 é exclusivamente ilustrativa.

  if (MODO_DEMO && usuario.value) {
    lista.push({
      id: 'usuario-demo',
      nome: usuario.value.nome || 'Usuário',
      email: usuario.value.email,
      apartamento: usuario.value.apartamento || '',
      foto: usuario.value.foto || '',
      pontos: 1250,
      souEu: true
    })
  }

  return lista
    .sort((a, b) =>
      b.pontos - a.pontos ||
      a.nome.localeCompare(b.nome, 'pt-BR')
    )
    .map((morador, index) => ({
      ...morador,
      posicao: index + 1
    }))
})

// Pódio

const podio = computed(() => [
  {
    ...ranking.value[1],
    posicao: 2,
    classe: 'prata'
  },
  {
    ...ranking.value[0],
    posicao: 1,
    classe: 'ouro'
  },
  {
    ...ranking.value[2],
    posicao: 3,
    classe: 'bronze'
  }
])

// Classificação abaixo do pódio

const classificacao = computed(() =>
  ranking.value.slice(3)
)

const totalMoradores = computed(() =>
  ranking.value.length
)

// Minha posição

const minhaPosicao = computed(() =>
  ranking.value.find(morador => morador.souEu)
)

const percentualTop = computed(() => {
  if (!minhaPosicao.value || !totalMoradores.value) {
    return null
  }

  return Math.ceil(
    minhaPosicao.value.posicao /
    totalMoradores.value * 100
  )
})

const pontosParaSubir = computed(() => {
  if (!minhaPosicao.value) return 0

  const indice = minhaPosicao.value.posicao - 1

  if (indice === 0) return 0

  const anterior = ranking.value[indice - 1]

  return Math.max(
    0,
    anterior.pontos -
    minhaPosicao.value.pontos + 1
  )
})

const progresso = computed(() => {
  if (!minhaPosicao.value) return 0

  const indice = minhaPosicao.value.posicao - 1

  if (indice === 0) return 100

  const anterior = ranking.value[indice - 1]

  return Math.min(
    100,
    minhaPosicao.value.pontos /
    (anterior.pontos + 1) * 100
  )
})
</script>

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
        Modo demonstração — pontuações e participantes
        ilustrativos.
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
            {{ usuario?.nomeCondominio || 'Não informado' }}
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
              {{ usuario?.nomeCondominio || 'Morador' }}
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

<style scoped>

/* ESTRUTURA */

.ranking-pagina {
  width: 100%;
  min-width: 0;
  padding-bottom: 28px;
}

.ranking-pagina * {
  box-sizing: border-box;
}

/* CABEÇALHO */

.ranking-cabecalho {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 24px;
}

.ranking-trofeu {
  width: 58px;
  height: 58px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 16px;
  background: var(--verde-menta);
  color: var(--verde-azulado);
  font-size: 27px;
}

.ranking-aviso {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  margin-bottom: 20px;
  border: 1px solid var(--borda);
  border-radius: var(--raio-botao);
  background: var(--verde-menta);
  color: var(--azul-profundo);
  font-size: 13px;
}

/* INFORMAÇÕES */

.ranking-informacoes {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  align-items: center;
  padding: 18px 22px;
  margin-bottom: 24px;
  background: var(--branco);
  border: 1px solid var(--borda);
  border-radius: var(--raio-cartao);
  box-shadow: var(--sombra);
}

.ranking-info-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.ranking-info-item i {
  color: var(--verde-azulado);
  font-size: 22px;
}

.ranking-info-item span {
  display: block;
  margin-bottom: 4px;
  color: var(--texto-secundario);
  font-size: 12px;
}

.ranking-info-item strong {
  color: var(--texto-principal);
  font-size: 14px;
}

.ranking-condominio {
  margin-left: auto;
}

/* GRADE PRINCIPAL */

.ranking-grade {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  align-items: stretch;
  gap: 22px;
  margin-bottom: 24px;
}

.ranking-cartao {
  min-width: 0;
  padding: 22px;
  border: 1px solid var(--borda);
  border-radius: var(--raio-cartao);
  background: var(--branco);
  box-shadow: var(--sombra);
}

.ranking-titulo-cartao {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
}

.ranking-icone-titulo {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  flex-shrink: 0;
  border-radius: 12px;
  background: var(--verde-menta);
  color: var(--verde-azulado);
  font-size: 20px;
}

.ranking-titulo-cartao h2 {
  margin: 0 0 4px;
  color: var(--texto-principal);
  font-size: 18px;
  font-weight: 700;
}

.ranking-titulo-cartao p {
  margin: 0;
  color: var(--texto-secundario);
  font-size: 12px;
}

/* PÓDIO */

.ranking-podio {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  align-items: end;
  gap: 12px;
  padding-top: 10px;
}

.ranking-podio-item {
  --medalha: #a1aab1;
  --medalha-fundo: #edf0f3;

  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.ranking-podio-item.ouro {
  --medalha: #d2a43b;
  --medalha-fundo: #fff4d6;
}

.ranking-podio-item.prata {
  --medalha: #8e9ba5;
  --medalha-fundo: #edf0f3;
}

.ranking-podio-item.bronze {
  --medalha: #bd8059;
  --medalha-fundo: #f9e8dd;
}

.ranking-coroa {
  height: 30px;
  color: var(--medalha);
  font-size: 24px;
}

.ranking-avatar-container {
  position: relative;
  margin-bottom: 22px;
}

.ranking-avatar-podio {
  width: 64px;
  height: 64px;
  display: grid;
  place-items: center;
  overflow: hidden;
  border: 3px solid var(--medalha);
  border-radius: 50%;
  background: var(--medalha-fundo);
  color: var(--medalha);
  font-size: 21px;
  font-weight: 700;
}

.ouro .ranking-avatar-podio {
  width: 78px;
  height: 78px;
  font-size: 25px;
}

.ranking-avatar-podio img,
.ranking-avatar-lista img,
.ranking-minha-foto img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 50%;
}

.ranking-medalha {
  position: absolute;
  bottom: -12px;
  left: 50%;
  transform: translateX(-50%);
  width: 29px;
  height: 29px;
  display: grid;
  place-items: center;
  border: 2px solid var(--branco);
  border-radius: 50%;
  background: var(--medalha);
  color: white;
  font-size: 12px;
  font-weight: 700;
}

.ranking-podio-item h3 {
  width: 100%;
  min-height: 34px;
  margin: 0;
  color: var(--texto-principal);
  font-size: 13px;
  font-weight: 700;
  overflow-wrap: anywhere;
}

.ranking-apartamento {
  margin-top: 4px;
  color: var(--texto-secundario);
  font-size: 11px;
}

.ranking-pontos-podio {
  margin-top: 12px;
  color: var(--verde-azulado);
  font-size: 24px;
  font-weight: 800;
}

.ouro .ranking-pontos-podio {
  font-size: 29px;
}

.ranking-legenda-pontos {
  margin-top: 2px;
  color: var(--texto-secundario);
  font-size: 11px;
}

.ranking-base-podio {
  display: grid;
  place-items: center;
  width: 100%;
  height: 74px;
  margin-top: 16px;
  border: 1px solid var(--medalha);
  border-top: 4px solid var(--medalha);
  border-radius: 12px 12px 4px 4px;
  background: var(--medalha-fundo);
  color: var(--medalha);
  font-size: 30px;
  font-weight: 800;
}

.ouro .ranking-base-podio {
  height: 108px;
}

.bronze .ranking-base-podio {
  height: 54px;
}

.ranking-mensagem-podio {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px;
  margin-top: 22px;
  border-radius: 10px;
  background: var(--fundo-claro);
  color: var(--verde-azulado);
}

.ranking-mensagem-podio i {
  font-size: 22px;
}

.ranking-mensagem-podio p {
  margin: 0;
  font-size: 12px;
  line-height: 1.6;
}

/* CLASSIFICAÇÃO */

.ranking-tabela {
  width: 100%;
}

.ranking-tabela-cabecalho,
.ranking-linha {
  display: grid;
  grid-template-columns: 34px minmax(0, 1fr) auto;
  align-items: center;
  gap: 12px;
}

.ranking-tabela-cabecalho {
  padding: 0 10px 12px;
  border-bottom: 1px solid var(--borda);
  color: var(--texto-secundario);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.5px;
}

.ranking-tabela-cabecalho span:last-child {
  text-align: right;
}

.ranking-linha {
  min-height: 67px;
  padding: 12px 10px;
  border-bottom: 1px solid var(--borda);
  transition: background 0.2s;
}

.ranking-linha:last-child {
  border-bottom: none;
}

.ranking-linha:hover {
  background: var(--fundo-claro);
}

.ranking-linha-voce {
  margin: 4px 0;
  border: 1px solid var(--verde-azulado);
  border-radius: 10px;
  background: var(--verde-menta);
}

.ranking-posicao {
  color: var(--verde-azulado);
  font-size: 16px;
}

.ranking-morador {
  display: flex;
  align-items: center;
  min-width: 0;
  gap: 10px;
}

.ranking-avatar-lista {
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  overflow: hidden;
  border-radius: 50%;
  background: var(--verde-menta);
  color: var(--verde-azulado);
  font-size: 12px;
  font-weight: 700;
}

.ranking-morador-dados {
  min-width: 0;
}

.ranking-nome {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.ranking-nome strong {
  color: var(--texto-principal);
  font-size: 13px;
  overflow-wrap: anywhere;
}

.ranking-morador-dados small {
  display: block;
  margin-top: 4px;
  color: var(--texto-secundario);
  font-size: 11px;
}

.ranking-badge-voce {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 20px;
  background: var(--verde-azulado);
  color: var(--branco);
  font-size: 9px;
  font-weight: 700;
}

.ranking-podio-item .ranking-badge-voce {
  margin-top: 8px;
}

.ranking-pontos-lista {
  text-align: right;
}

.ranking-pontos-lista strong {
  display: block;
  color: var(--verde-azulado);
  font-size: 15px;
}

.ranking-pontos-lista small {
  color: var(--texto-secundario);
  font-size: 10px;
}

.ranking-sem-classificacao {
  padding: 16px;
  color: var(--texto-secundario);
  font-size: 13px;
  text-align: center;
}

/* MINHA POSIÇÃO */

.ranking-minha-posicao {
  padding: 24px;
  margin-bottom: 24px;
  border: 1px solid var(--borda);
  border-radius: var(--raio-cartao);
  background: var(--branco);
  box-shadow: var(--sombra);
}

.ranking-minha-grade {
  display: grid;
  grid-template-columns: minmax(0, 2fr) repeat(3, minmax(0, 1fr));
  align-items: center;
  gap: 20px;
}

.ranking-meu-perfil {
  display: flex;
  align-items: center;
  min-width: 0;
  gap: 14px;
}

.ranking-minha-foto {
  width: 64px;
  height: 64px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  overflow: hidden;
  border: 3px solid var(--verde-azulado);
  border-radius: 50%;
  background: var(--verde-menta);
  color: var(--verde-azulado);
  font-size: 20px;
  font-weight: 700;
}

.ranking-meu-perfil h3 {
  margin: 0 0 5px;
  color: var(--texto-principal);
  font-size: 16px;
  overflow-wrap: anywhere;
}

.ranking-meu-perfil p {
  margin: 0 0 8px;
  color: var(--texto-secundario);
  font-size: 11px;
}

.ranking-estatistica {
  padding-left: 18px;
  border-left: 1px solid var(--borda);
}

.ranking-estatistica span {
  display: block;
  margin-bottom: 8px;
  color: var(--texto-secundario);
  font-size: 12px;
}

.ranking-estatistica strong {
  color: var(--verde-azulado);
  font-size: 25px;
  font-weight: 800;
}

/* PROGRESSO */

.ranking-progresso {
  padding-top: 20px;
  margin-top: 24px;
  border-top: 1px solid var(--borda);
}

.ranking-progresso-texto {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  margin-bottom: 12px;
  color: var(--texto-secundario);
  font-size: 13px;
}

.ranking-progresso-texto i {
  margin-right: 5px;
  color: var(--verde-azulado);
}

.ranking-progresso-texto strong {
  color: var(--verde-azulado);
}

.ranking-barra {
  height: 9px;
  overflow: hidden;
  border-radius: 20px;
  background: var(--fundo-claro);
}

.ranking-barra-preenchimento {
  height: 100%;
  border-radius: 20px;
  background: var(--verde-azulado);
  transition: width 0.5s ease;
}

/* ESTADO VAZIO */

.ranking-vazio {
  padding: 45px 20px;
  margin-bottom: 24px;
  text-align: center;
}

.ranking-vazio i {
  color: var(--verde-azulado);
  font-size: 42px;
}

.ranking-vazio h2 {
  margin: 16px 0 8px;
  color: var(--texto-principal);
}

.ranking-vazio p {
  color: var(--texto-secundario);
  font-size: 14px;
}

/* BANNER */

.ranking-banner {
  position: relative;
  display: flex;
  align-items: center;
  gap: 20px;
  overflow: hidden;
  padding: 28px;
  border-radius: var(--raio-cartao);
  background: linear-gradient(
    120deg,
    var(--azul-profundo),
    var(--verde-azulado)
  );
  color: var(--branco);
}

.ranking-banner-icone {
  z-index: 1;
  width: 66px;
  height: 66px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.12);
  font-size: 34px;
}

.ranking-banner-texto {
  position: relative;
  z-index: 1;
}

.ranking-banner-texto span {
  color: var(--verde-menta);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 2px;
}

.ranking-banner-texto h2 {
  margin: 8px 0;
  color: var(--branco);
  font-size: 24px;
}

.ranking-banner-texto p {
  margin: 0;
  color: var(--branco);
  font-size: 13px;
  line-height: 1.6;
}

.ranking-banner-decoracao {
  position: absolute;
  right: -15px;
  bottom: -70px;
  color: rgba(255, 255, 255, 0.07);
  font-size: 220px;
  pointer-events: none;
}

/* RESPONSIVIDADE */

@media (max-width: 1200px) {
  .ranking-grade {
    grid-template-columns: 1fr;
  }

  .ranking-podio {
    max-width: 540px;
    margin: 0 auto;
  }

  .ranking-minha-grade {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .ranking-meu-perfil {
    grid-column: 1 / -1;
  }
}

@media (max-width: 768px) {
  .ranking-informacoes {
    gap: 18px;
  }

  .ranking-condominio {
    width: 100%;
    margin-left: 0;
  }

  .ranking-cartao,
  .ranking-minha-posicao {
    padding: 16px;
  }

  .ranking-estatistica {
    padding-left: 10px;
  }

  .ranking-estatistica strong {
    font-size: 20px;
  }

  .ranking-banner {
    padding: 20px;
  }

  .ranking-banner-texto h2 {
    font-size: 20px;
  }
}

@media (max-width: 480px) {
  .ranking-podio {
    gap: 6px;
  }

  .ranking-avatar-podio {
    width: 48px;
    height: 48px;
    font-size: 16px;
  }

  .ouro .ranking-avatar-podio {
    width: 58px;
    height: 58px;
    font-size: 20px;
  }

  .ranking-pontos-podio {
    font-size: 19px;
  }

  .ouro .ranking-pontos-podio {
    font-size: 22px;
  }

  .ranking-podio-item h3 {
    font-size: 11px;
  }

  .ranking-tabela-cabecalho,
  .ranking-linha {
    grid-template-columns: 25px minmax(0, 1fr) auto;
    gap: 6px;
  }

  .ranking-avatar-lista {
    width: 30px;
    height: 30px;
    font-size: 10px;
  }

  .ranking-nome strong {
    font-size: 12px;
  }

  .ranking-morador {
    gap: 6px;
  }

  .ranking-estatistica strong {
    font-size: 17px;
  }

  .ranking-estatistica span {
    font-size: 10px;
  }

  .ranking-banner-icone {
    width: 44px;
    height: 44px;
    font-size: 24px;
  }

  .ranking-banner {
    gap: 12px;
  }

  .ranking-banner-texto h2 {
    font-size: 17px;
  }

  .ranking-trofeu {
    display: none;
  }
}

</style>