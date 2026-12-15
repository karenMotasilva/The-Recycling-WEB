<script setup>
import {
  computed,
  onMounted,
  onUnmounted,
  ref
} from 'vue'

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

// Materiais e pontuação por kg

const materiais = [
  { nome: 'Papel e papelão', pontosPorKg: 8 },
  { nome: 'Plástico', pontosPorKg: 10 },
  { nome: 'Metal', pontosPorKg: 15 },
  { nome: 'Vidro', pontosPorKg: 5 },
  { nome: 'Eletrônicos', pontosPorKg: 20 }
]

const usuario = ref({})
const dados = ref(null)
const agora = ref(Date.now())
const aberto = ref(false)
const peso = ref('')
const tipoResiduo = ref('')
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

  if (!dados.value) {
    dados.value = JSON.parse(JSON.stringify(dadosIniciais))
    localStorage.setItem('recompensas', JSON.stringify(dados.value))
  }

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

// Cálculo dos pontos estimados

const pontosEstimados = computed(() => {
  const material = materiais.find(
    item => item.nome === tipoResiduo.value
  )

  const kg = Number(String(peso.value).replace(',', '.'))

  if (!material || !Number.isFinite(kg) || kg <= 0) {
    return 0
  }

  return Math.round(kg * material.pontosPorKg)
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
  tipoResiduo.value = ''
  mensagem.value = ''
}

// Registro local de descarte

function registrar() {
  const kg = Number(
    String(peso.value).replace(',', '.')
  )

  const material = materiais.find(
    item => item.nome === tipoResiduo.value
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

  if (!material) {
    mostrarMensagem(
      'Selecione o tipo de material.',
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

  if (!atuais) {
    mostrarMensagem(
      'Acesse Recompensas para inicializar os dados do projeto.',
      true
    )
    return
  }

  const pontos = Math.round(kg * material.pontosPorKg)
  const data = new Date()

  const registro = {
    id: crypto.randomUUID(),
    data: data.toLocaleDateString('pt-BR'),
    criadoEm: data.toISOString(),
    local,
    peso: kg,
    tipoResiduo: material.nome,
    pontosPorKg: material.pontosPorKg,
    pontos,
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
        saldoPontos: (Number(atuais.saldoPontos) || 0) + pontos,
        historico: [...registros, registro]
      })
    )

    carregar()

    window.dispatchEvent(
      new Event('recompensas-atualizadas')
    )

    aberto.value = false
    peso.value = ''
    tipoResiduo.value = ''

    mostrarMensagem(
      `Descarte registrado! Você ganhou ${pontos} pontos.`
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

    <div class="inicio-cabecalho">
      <h1 class="titulo-pagina">Tela Inicial</h1>

      <p class="subtitulo-pagina">
        Boas-vindas{{ usuario.nome ? ', ' + usuario.nome : '' }}!
      </p>
    </div>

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

    <div class="inicio-painel">

      <div class="inicio-saldo">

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
          <path d="M42 64 Q0 75 20 132 Q58 108 42 64" fill="currentColor"/>
          <path d="M24 150 Q63 110 96 147 Q60 177 24 150" fill="currentColor"/>
          <path d="M20 176 Q48 146 72 178 Q42 198 20 176" fill="currentColor"/>
          <path d="M22 210 Q62 175 96 213 Q56 241 22 210" fill="currentColor"/>
          <path d="M22 205 Q-8 190 6 157 Q30 174 22 205" fill="currentColor"/>
        </svg>

        <div class="inicio-circulo">
          <span>Saldo de Pontos</span>
          <strong>{{ formatar(saldo) }}</strong>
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
          <path d="M42 64 Q0 75 20 132 Q58 108 42 64" fill="currentColor"/>
          <path d="M24 150 Q63 110 96 147 Q60 177 24 150" fill="currentColor"/>
          <path d="M20 176 Q48 146 72 178 Q42 198 20 176" fill="currentColor"/>
          <path d="M22 210 Q62 175 96 213 Q56 241 22 210" fill="currentColor"/>
          <path d="M22 205 Q-8 190 6 157 Q30 174 22 205" fill="currentColor"/>
        </svg>

      </div>

      <div class="inicio-impacto">

        <h2>Cada descarte faz a diferença.</h2>

        <p>Seu impacto começa com pequenas atitudes.</p>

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

        <form
          v-if="aberto"
          class="inicio-formulario"
          @submit.prevent="registrar"
        >

          <h3>Registrar descarte</h3>

          <label for="inicio-material">
            Tipo de material
          </label>

          <select
            id="inicio-material"
            v-model="tipoResiduo"
            required
          >
            <option value="" disabled>
              Selecione o material
            </option>

            <option
              v-for="material in materiais"
              :key="material.nome"
              :value="material.nome"
            >
              {{ material.nome }} — {{ material.pontosPorKg }} pontos/kg
            </option>
          </select>

          <label for="inicio-peso">
            Peso do resíduo (kg)
          </label>

          <input
            id="inicio-peso"
            v-model="peso"
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Ex: 1.50"
            required
          />

          <div class="inicio-pontos-estimados">
            <span>Pontos que você receberá:</span>
            <strong>{{ formatar(pontosEstimados) }} pts</strong>
          </div>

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