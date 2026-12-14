<script setup>
import {
  computed,
  onMounted,
  onUnmounted,
  ref
} from 'vue'

const usuario = ref({})
const dados = ref(null)
const agora = ref(Date.now())
const aberto = ref(false)
const peso = ref('')
const mensagem = ref('')
const erro = ref(false)

let relogio

// Leitura segura dos dados locais

function ler(chave, padrao) {
  try {
    return JSON.parse(localStorage.getItem(chave)) ?? padrao
  } catch {
    return padrao
  }
}

function carregar() {
  usuario.value = ler('usuarioLogado', {})
  dados.value = ler('recompensas', null)
  agora.value = Date.now()
}

// Dados compartilhados com a página de recompensas

const historico = computed(() =>
  Array.isArray(dados.value?.historico)
    ? dados.value.historico
    : []
)

const saldo = computed(() =>
  dados.value?.saldoPontos ??
  usuario.value.pontos ??
  null
)

const impacto = computed(() =>
  historico.value.reduce(
    (total, item) => total + (Number(item.peso) || 0),
    0
  )
)

const recompensas = computed(() => {
  const lista = dados.value?.recompensas

  return Array.isArray(lista)
    ? lista.filter(item => item.ativo).slice(0, 3)
    : []
})

// Formatação dos valores

function formatar(valor) {
  if (valor == null || !Number.isFinite(Number(valor))) {
    return '—'
  }

  return Number(valor).toLocaleString('pt-BR', {
    maximumFractionDigits: 2
  })
}

// Data do último descarte

function dataRegistro(item) {
  if (item.criadoEm) {
    return Date.parse(item.criadoEm)
  }

  const partes = String(item.data ?? '').split('/')

  if (partes.length !== 3) return NaN

  return new Date(
    Number(partes[2]),
    Number(partes[1]) - 1,
    Number(partes[0])
  ).getTime()
}

const ultimo = computed(() => {
  const datas = historico.value
    .map(dataRegistro)
    .filter(Number.isFinite)

  if (!datas.length) return 'Sem registros'

  const minutos = Math.max(
    0,
    Math.floor(
      (agora.value - Math.max(...datas)) / 60000
    )
  )

  if (minutos < 1) return 'Agora'
  if (minutos < 60) return `${minutos} min`

  if (minutos < 1440) {
    return `${Math.floor(minutos / 60)} h`
  }

  const dias = Math.floor(minutos / 1440)

  return `${dias} ${dias === 1 ? 'dia' : 'dias'}`
})

// Mensagens

function mostrarMensagem(texto, falha = false) {
  mensagem.value = texto
  erro.value = falha
}

function abrirFormulario() {
  aberto.value = !aberto.value
  mensagem.value = ''
}

function cancelar() {
  aberto.value = false
  peso.value = ''
  mensagem.value = ''
}

// Registro local de descarte

function registrar() {
  const kg = Number(
    String(peso.value).replace(',', '.')
  )

  const local =
    usuario.value.nomeCondominio ||
    usuario.value.condominio

  if (!usuario.value.email) {
    mostrarMensagem(
      'Entre na sua conta para registrar um descarte.',
      true
    )
    return
  }

  if (!Number.isFinite(kg) || kg <= 0) {
    mostrarMensagem('Informe um peso válido.', true)
    return
  }

  if (!local) {
    mostrarMensagem(
      'Cadastre seu condomínio no perfil.',
      true
    )
    return
  }

  const atuais = ler('recompensas', null)

  // Preserva a inicialização feita pela página
  // de recompensas, sem sobrescrever seus dados.

  if (!atuais) {
    mostrarMensagem(
      'Acesse Recompensas para inicializar os dados do projeto.',
      true
    )
    return
  }

  const data = new Date()

  const registro = {
    id: crypto.randomUUID(),
    data: data.toLocaleDateString('pt-BR'),
    criadoEm: data.toISOString(),
    local,
    peso: kg,
    pontos: 0,
    usuarioEmail: usuario.value.email
  }

  const registros = Array.isArray(atuais.historico)
    ? atuais.historico
    : []

  try {
    localStorage.setItem(
      'recompensas',
      JSON.stringify({
        ...atuais,
        historico: [...registros, registro]
      })
    )

    carregar()

    window.dispatchEvent(
      new Event('recompensas-atualizadas')
    )

    aberto.value = false
    peso.value = ''

    mostrarMensagem(
      'Descarte registrado neste navegador. A pontuação aguarda integração.'
    )
  } catch {
    mostrarMensagem(
      'Não foi possível salvar o descarte.',
      true
    )
  }
}

// Atualização dos dados

onMounted(() => {
  carregar()

  relogio = setInterval(() => {
    agora.value = Date.now()
  }, 15000)

  window.addEventListener('storage', carregar)
  window.addEventListener('usuario-atualizado', carregar)
  window.addEventListener('recompensas-atualizadas', carregar)
  window.addEventListener('focus', carregar)
})

onUnmounted(() => {
  clearInterval(relogio)

  window.removeEventListener('storage', carregar)
  window.removeEventListener('usuario-atualizado', carregar)
  window.removeEventListener('recompensas-atualizadas', carregar)
  window.removeEventListener('focus', carregar)
})
</script>

<template>
  <section class="inicio">

    <!-- TÍTULO -->

    <div class="inicio-cabecalho">
      <h1 class="titulo-pagina">
        Tela Inicial
      </h1>

      <p class="subtitulo-pagina">
        Boas-vindas{{ usuario.nome ? ', ' + usuario.nome : '' }}!
      </p>
    </div>

    <!-- MENSAGENS -->

    <div
      v-if="mensagem"
      class="inicio-alerta"
      :class="{ 'inicio-alerta-erro': erro }"
      role="status"
    >
      <i
        :class="erro
          ? 'bi bi-exclamation-circle'
          : 'bi bi-check-circle'"
      ></i>

      <span>{{ mensagem }}</span>

      <button
        type="button"
        aria-label="Fechar mensagem"
        @click="mensagem = ''"
      >
        <i class="bi bi-x-lg"></i>
      </button>
    </div>

    <!-- PAINEL PRINCIPAL -->

    <div class="inicio-painel">

      <!-- SALDO DE PONTOS -->

      <div class="inicio-saldo">

        <!-- FOLHAS DECORATIVAS -->

        <svg
          class="inicio-folhas folhas-esquerda"
          viewBox="0 0 110 240"
          aria-hidden="true"
        >
          <path
            d="M95 12 Q15 80 22 215"
            fill="none"
            stroke="currentColor"
            stroke-width="7"
          />

          <path
            d="M42 64 Q0 75 20 132 Q58 108 42 64"
            fill="currentColor"
          />

          <path
            d="M24 150 Q63 110 96 147 Q60 177 24 150"
            fill="currentColor"
          />

          <path
            d="M20 176 Q48 146 72 178 Q42 198 20 176"
            fill="currentColor"
          />

          <path
            d="M22 210 Q62 175 96 213 Q56 241 22 210"
            fill="currentColor"
          />

          <path
            d="M22 205 Q-8 190 6 157 Q30 174 22 205"
            fill="currentColor"
          />
        </svg>

        <div class="inicio-circulo">

          <span>Saldo de Pontos</span>

          <strong>
            {{ formatar(saldo) }}
          </strong>

        </div>

        <svg
          class="inicio-folhas folhas-direita"
          viewBox="0 0 110 240"
          aria-hidden="true"
        >
          <path
            d="M95 12 Q15 80 22 215"
            fill="none"
            stroke="currentColor"
            stroke-width="7"
          />

          <path
            d="M42 64 Q0 75 20 132 Q58 108 42 64"
            fill="currentColor"
          />

          <path
            d="M24 150 Q63 110 96 147 Q60 177 24 150"
            fill="currentColor"
          />

          <path
            d="M20 176 Q48 146 72 178 Q42 198 20 176"
            fill="currentColor"
          />

          <path
            d="M22 210 Q62 175 96 213 Q56 241 22 210"
            fill="currentColor"
          />

          <path
            d="M22 205 Q-8 190 6 157 Q30 174 22 205"
            fill="currentColor"
          />
        </svg>

      </div>

      <!-- IMPACTO AMBIENTAL -->

      <div class="inicio-impacto">

        <h2>Cada descarte faz a diferença.</h2>

        <p>
          Seu impacto começa com pequenas atitudes.
        </p>

        <div class="inicio-indicadores">

          <div class="inicio-indicador">

            <span>Seu impacto (kg):</span>

            <strong>
              {{ dados ? formatar(impacto) + ' kg' : '—' }}
            </strong>

          </div>

          <div class="inicio-indicador">

            <span>Último descarte:</span>

            <strong>{{ ultimo }}</strong>

          </div>

        </div>

        <button
          type="button"
          class="botao-principal inicio-botao-descarte"
          :aria-expanded="aberto"
          @click="abrirFormulario"
        >
          <i class="bi bi-trash"></i>

          <span>Descartar Resíduo</span>

          <i class="bi bi-broadcast inicio-sinal"></i>
        </button>

        <!-- FORMULÁRIO -->

        <form
          v-if="aberto"
          class="inicio-formulario"
          @submit.prevent="registrar"
        >

          <h3>Registrar descarte</h3>

          <label for="inicio-peso">
            Peso do resíduo (kg)
          </label>

          <input
            id="inicio-peso"
            v-model="peso"
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Ex: 1,50"
            required
          />

          <small>
            Registro manual de teste. A pontuação será
            definida pela futura integração.
          </small>

          <div class="inicio-formulario-acoes">

            <button
              class="botao-principal"
              type="submit"
            >
              Registrar
            </button>

            <button
              class="botao-secundario"
              type="button"
              @click="cancelar"
            >
              Cancelar
            </button>

          </div>

        </form>

      </div>

    </div>

    <!-- PRÓXIMAS RECOMPENSAS -->

    <div class="inicio-titulo">

      <h2>Próximas Recompensas</h2>

      <RouterLink to="/recompensas">
        Ver todas as recompensas
      </RouterLink>

    </div>

    <div
      v-if="recompensas.length"
      class="recompensas-lista inicio-recompensas"
    >

      <RouterLink
        v-for="item in recompensas"
        :key="item.id"
        to="/recompensas"
        class="recompensa-banner inicio-recompensa"
        :class="'banner-' + item.tipo"
      >

        <div class="inicio-recompensa-texto">

          <h3>{{ item.titulo }}</h3>

          <p>{{ item.categoria }}</p>

          <span>
            {{ formatar(item.pontosNecessarios) }} pontos
          </span>

        </div>

      </RouterLink>

    </div>

    <div v-else class="inicio-recompensas-vazio">

      <i class="bi bi-gift"></i>

      <div>
        <strong>Conheça suas recompensas</strong>

        <p>
          Consulte os benefícios disponíveis na página
          de recompensas.
        </p>
      </div>

      <RouterLink
        to="/recompensas"
        class="botao-secundario"
      >
        Ver recompensas
      </RouterLink>

    </div>

    <!-- SUA COMUNIDADE -->

    <div class="inicio-titulo inicio-titulo-comunidade">
      <h2>Sua comunidade</h2>
    </div>

    <RouterLink
      to="/ranking"
      class="inicio-comunidade"
    >

      <div class="inicio-comunidade-info">

        <i class="bi bi-trophy"></i>

        <div>

          <h3>Ranking do Condomínio</h3>

          <p>Acompanhe sua classificação!</p>

        </div>

      </div>

      <div class="inicio-comunidade-dado">

        <strong>—</strong>

        <span>Sua posição</span>

      </div>

      <div class="inicio-comunidade-dado">

        <strong>{{ formatar(saldo) }}</strong>

        <span>Saldo de pontos</span>

      </div>

      <i class="bi bi-chevron-right inicio-comunidade-seta"></i>

    </RouterLink>

  </section>
</template>

<style scoped>

/* ESTRUTURA */

.inicio {
  width: 100%;
  min-width: 0;
  padding-bottom: 30px;
}

.inicio * {
  box-sizing: border-box;
}

.inicio-cabecalho {
  margin-bottom: 28px;
}

/* PAINEL PRINCIPAL */

.inicio-painel {
  display: grid;
  grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
  align-items: center;
  gap: 36px;
  padding: 32px;
  margin-bottom: 32px;
  background: var(--branco, #ffffff);
  border-radius: var(--raio-cartao, 16px);
  box-shadow: var(--sombra);
}

/* SALDO */

.inicio-saldo {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 250px;
  isolation: isolate;
}

.inicio-circulo {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: clamp(150px, 18vw, 235px);
  aspect-ratio: 1;
  border: 11px solid var(--verde-azulado, #087f8c);
  border-radius: 50%;
  background: var(--branco, #ffffff);
  text-align: center;
}

.inicio-circulo span {
  margin-bottom: 8px;
  color: var(--texto-principal);
  font-size: 18px;
}

.inicio-circulo strong {
  color: var(--azul-profundo, #123b46);
  font-size: clamp(30px, 4vw, 48px);
  font-weight: 800;
  line-height: 1.1;
}

.inicio-folhas {
  position: absolute;
  z-index: 1;
  width: 29%;
  height: 95%;
  max-width: 115px;
  pointer-events: none;
}

.folhas-esquerda {
  left: 0;
  color: #75bfb2;
}

.folhas-direita {
  right: 0;
  color: #3996a0;
  transform: scaleX(-1);
}

/* IMPACTO */

.inicio-impacto {
  min-width: 0;
}

.inicio-impacto h2 {
  margin: 0 0 10px;
  color: var(--texto-principal);
  font-size: clamp(21px, 2.1vw, 28px);
  font-weight: 700;
}

.inicio-impacto > p {
  margin: 0 0 26px;
  color: var(--texto-secundario);
  font-size: 15px;
  line-height: 1.5;
}

.inicio-indicadores {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.inicio-indicador {
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-height: 80px;
  padding: 14px 18px;
  border-radius: var(--raio-botao, 12px);
  background: var(--fundo-claro, #e8f4f5);
}

.inicio-indicador span {
  margin-bottom: 6px;
  color: var(--texto-secundario);
  font-size: 13px;
}

.inicio-indicador strong {
  color: var(--texto-principal);
  font-size: 24px;
  font-weight: 700;
}

/* BOTÃO DE DESCARTE */

.inicio-botao-descarte {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 14px;
  width: 100%;
  min-height: 64px;
  padding: 14px 20px;
  border: none;
  border-radius: var(--raio-botao, 12px);
  background: var(--verde-azulado, #087f8c);
  color: var(--branco, #ffffff);
  font-size: 19px;
  font-weight: 600;
  cursor: pointer;
  transition: filter 0.2s;
}

.inicio-botao-descarte:hover {
  filter: brightness(0.92);
}

.inicio-botao-descarte i {
  font-size: 27px;
}

.inicio-sinal {
  margin-left: auto;
}

/* FORMULÁRIO */

.inicio-formulario {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 20px;
  margin-top: 18px;
  border: 1px solid var(--borda, #d0e2e5);
  border-radius: var(--raio-botao, 12px);
  background: var(--fundo-claro, #e8f4f5);
}

.inicio-formulario h3 {
  margin: 0 0 4px;
  color: var(--texto-principal);
  font-size: 17px;
}

.inicio-formulario label {
  color: var(--texto-principal);
  font-size: 14px;
  font-weight: 600;
}

.inicio-formulario input {
  width: 100%;
  min-height: 45px;
  padding: 12px;
  border: 1px solid var(--borda, #d0e2e5);
  border-radius: 8px;
  background: var(--branco, #ffffff);
  color: var(--texto-principal);
  font: inherit;
}

.inicio-formulario input:focus {
  outline: 2px solid var(--verde-azulado);
  outline-offset: 1px;
}

.inicio-formulario small {
  color: var(--texto-secundario);
  font-size: 12px;
}

.inicio-formulario-acoes {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 4px;
}

.inicio-formulario-acoes button {
  flex: 1;
  min-height: 42px;
}

/* TÍTULOS DAS SEÇÕES */

.inicio-titulo {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 18px;
}

.inicio-titulo h2 {
  margin: 0;
  color: var(--texto-principal);
  font-size: 22px;
  font-weight: 700;
}

.inicio-titulo a {
  color: var(--verde-azulado);
  font-size: 13px;
  font-weight: 700;
  text-decoration: none;
}

.inicio-titulo a:hover {
  text-decoration: underline;
}

/* RECOMPENSAS */

.inicio-recompensas {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 22px;
  margin-bottom: 36px;
}

.inicio-recompensa {
  position: relative;
  display: flex;
  align-items: center;
  min-width: 0;
  min-height: 118px;
  padding: 16px;
  overflow: hidden;
  border-radius: var(--raio-botao, 12px);
  color: var(--branco, #ffffff);
  text-decoration: none;
  transition: transform 0.2s;
}

.inicio-recompensa:hover {
  color: var(--branco, #ffffff);
  transform: translateY(-3px);
}

.inicio-recompensa-texto {
  position: relative;
  z-index: 1;
  width: 62%;
}

.inicio-recompensa h3 {
  margin: 0 0 5px;
  color: var(--branco, #ffffff);
  font-size: 18px;
  font-weight: 700;
  line-height: 1.3;
}

.inicio-recompensa p {
  margin: 0 0 6px;
  color: var(--branco, #ffffff);
  font-size: 13px;
  line-height: 1.4;
}

.inicio-recompensa span {
  color: var(--branco, #ffffff);
  font-size: 13px;
}

/* ESTADO SEM RECOMPENSAS */

.inicio-recompensas-vazio {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 18px;
  padding: 24px;
  margin-bottom: 36px;
  border-radius: var(--raio-cartao, 16px);
  background: var(--branco, #ffffff);
}

.inicio-recompensas-vazio > i {
  color: var(--verde-azulado);
  font-size: 32px;
}

.inicio-recompensas-vazio > div {
  flex: 1;
}

.inicio-recompensas-vazio strong {
  color: var(--texto-principal);
}

.inicio-recompensas-vazio p {
  margin: 5px 0 0;
  color: var(--texto-secundario);
  font-size: 13px;
}

/* COMUNIDADE */

.inicio-titulo-comunidade {
  margin-top: 8px;
}

.inicio-comunidade {
  display: grid;
  grid-template-columns: minmax(0, 2fr) 1fr 1fr auto;
  align-items: center;
  gap: 24px;
  min-height: 125px;
  padding: 26px;
  border-radius: var(--raio-cartao, 16px);
  background: var(--branco, #ffffff);
  color: var(--texto-principal);
  text-decoration: none;
  box-shadow: var(--sombra);
  transition: transform 0.2s;
}

.inicio-comunidade:hover {
  color: var(--texto-principal);
  transform: translateY(-2px);
}

.inicio-comunidade-info {
  display: flex;
  align-items: center;
  gap: 20px;
}

.inicio-comunidade-info > i {
  color: var(--texto-secundario);
  font-size: 32px;
}

.inicio-comunidade-info h3 {
  margin: 0 0 8px;
  color: var(--texto-principal);
  font-size: 17px;
  font-weight: 700;
}

.inicio-comunidade-info p {
  margin: 0;
  color: var(--verde-azulado);
  font-size: 13px;
}

.inicio-comunidade-dado {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.inicio-comunidade-dado strong {
  color: var(--verde-azulado);
  font-size: 30px;
  font-weight: 700;
}

.inicio-comunidade-dado span {
  color: var(--texto-secundario);
  font-size: 12px;
}

.inicio-comunidade-seta {
  color: var(--verde-azulado);
}

/* MENSAGENS */

.inicio-alerta {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 18px;
  margin-bottom: 20px;
  border-radius: var(--raio-botao, 12px);
  background: var(--verde-menta, #d7f1e9);
  color: var(--azul-profundo);
  font-size: 14px;
}

.inicio-alerta-erro {
  background: #fde8e8;
  color: #a12626;
}

.inicio-alerta span {
  flex: 1;
}

.inicio-alerta button {
  border: none;
  background: transparent;
  color: inherit;
  cursor: pointer;
}

/* RESPONSIVIDADE */

@media (max-width: 1200px) {
  .inicio-painel {
    gap: 22px;
    padding: 24px;
  }

  .inicio-indicadores {
    gap: 12px;
  }

  .inicio-recompensas {
    gap: 14px;
  }

  .inicio-recompensa h3 {
    font-size: 16px;
  }
}

@media (max-width: 1000px) {
  .inicio-painel {
    grid-template-columns: 1fr;
  }

  .inicio-saldo {
    width: 100%;
    max-width: 420px;
    margin: 0 auto;
  }

  .inicio-circulo {
    width: 220px;
  }

  .inicio-recompensas {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .inicio-comunidade {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .inicio-comunidade-info {
    grid-column: 1 / -1;
  }

  .inicio-comunidade-seta {
    display: none;
  }
}

@media (max-width: 600px) {
  .inicio-painel {
    padding: 18px;
  }

  .inicio-saldo {
    min-height: 210px;
  }

  .inicio-circulo {
    width: 180px;
    border-width: 9px;
  }

  .inicio-circulo span {
    font-size: 15px;
  }

  .inicio-circulo strong {
    font-size: 36px;
  }

  .inicio-indicador {
    padding: 12px;
  }

  .inicio-indicador span {
    font-size: 11px;
  }

  .inicio-indicador strong {
    font-size: 19px;
  }

  .inicio-botao-descarte {
    font-size: 16px;
    padding: 14px;
  }

  .inicio-recompensas {
    grid-template-columns: 1fr;
  }

  .inicio-recompensa {
    min-height: 125px;
  }

  .inicio-titulo h2 {
    font-size: 19px;
  }

  .inicio-comunidade {
    padding: 20px;
    gap: 20px;
  }

  .inicio-comunidade-dado strong {
    font-size: 25px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .inicio * {
    transition: none !important;
  }
}

</style>