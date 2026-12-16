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
              {{ material.nome }} —
              {{ material.pontosPorKg }} pontos/kg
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

            <strong>
              {{ formatar(pontosEstimados) }} pts
            </strong>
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
  name: 'TelaInicial',

  data() {
    return {
      usuario: {},
      dados: null,
      agora: Date.now(),
      aberto: false,
      peso: '',
      tipoResiduo: '',
      mensagem: '',
      erro: false,
      relogio: null,

      materiais: [
        {
          nome: 'Papel e papelão',
          pontosPorKg: 8
        },
        {
          nome: 'Plástico',
          pontosPorKg: 10
        },
        {
          nome: 'Metal',
          pontosPorKg: 15
        },
        {
          nome: 'Vidro',
          pontosPorKg: 5
        },
        {
          nome: 'Eletrônicos',
          pontosPorKg: 20
        }
      ]
    }
  },

  computed: {
    condominio() {
      return (
        this.usuario.nomeCondominio ||
        this.usuario.condominio ||
        ''
      )
    },

    historico() {
      return Array.isArray(this.dados?.historico)
        ? this.dados.historico
        : []
    },

    saldo() {
      return (
        this.dados?.saldoPontos ??
        this.usuario.pontos ??
        null
      )
    },

    meusDescartes() {
      const email = this.normalizar(
        this.usuario.email
      )

      if (!email) {
        return []
      }

      return this.historico.filter(registro =>
        this.normalizar(registro.usuarioEmail) === email
      )
    },

    impacto() {
      return this.meusDescartes.reduce(
        (total, item) =>
          total + (Number(item.peso) || 0),
        0
      )
    },

    recompensas() {
      const lista = this.dados?.recompensas

      return Array.isArray(lista)
        ? lista.filter(item => item.ativo).slice(0, 3)
        : []
    },

    pontosEstimados() {
      const material = this.materiais.find(
        item => item.nome === this.tipoResiduo
      )

      const kg = Number(
        String(this.peso).replace(',', '.')
      )

      if (
        !material ||
        !Number.isFinite(kg) ||
        kg <= 0
      ) {
        return 0
      }

      return Math.round(
        kg * material.pontosPorKg
      )
    },

    ultimo() {
      const datas = this.meusDescartes
        .map(item => this.dataRegistro(item))
        .filter(Number.isFinite)

      if (!datas.length) {
        return 'Sem registros'
      }

      const minutos = Math.max(
        0,
        Math.floor(
          (this.agora - Math.max(...datas)) / 60000
        )
      )

      if (minutos < 1) {
        return 'Agora'
      }

      if (minutos < 60) {
        return `${minutos} min`
      }

      if (minutos < 1440) {
        return `${Math.floor(minutos / 60)} h`
      }

      const dias = Math.floor(minutos / 1440)

      return `${dias} ${dias === 1 ? 'dia' : 'dias'}`
    },

    rankingCondominio() {
      const emailAtual = this.normalizar(
        this.usuario.email
      )

      const condominioAtual = this.normalizar(
        this.condominio
      )

      if (!emailAtual || !condominioAtual) {
        return []
      }

      const moradores = new Map()

      moradores.set(emailAtual, {
        id: emailAtual,
        email: emailAtual,
        nome: this.usuario.nome || 'Usuário',
        pontos: 0
      })

      this.historico.forEach(registro => {
        const email = this.normalizar(
          registro.usuarioEmail
        )

        const local = this.normalizar(
          registro.local
        )

        if (!email || local !== condominioAtual) {
          return
        }

        const pontos = Number(registro.pontos)

        if (!Number.isFinite(pontos) || pontos < 0) {
          return
        }

        if (!moradores.has(email)) {
          moradores.set(email, {
            id: email,
            email,
            nome: registro.usuarioNome || 'Morador',
            pontos: 0
          })
        }

        moradores.get(email).pontos += pontos
      })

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

    minhaPosicao() {
      const email = this.normalizar(
        this.usuario.email
      )

      return this.rankingCondominio.find(
        morador => morador.email === email
      )
    },

    posicaoRanking() {
      return this.minhaPosicao
        ? `${this.minhaPosicao.posicao}º`
        : '—'
    },

    pontosRanking() {
      return this.minhaPosicao?.pontos ?? 0
    }
  },

  methods: {
    normalizar(valor) {
      return String(valor || '')
        .trim()
        .toLowerCase()
    },

    ler(chave, padrao) {
      try {
        return JSON.parse(
          localStorage.getItem(chave)
        ) ?? padrao
      } catch {
        return padrao
      }
    },

    carregar() {
      this.usuario = this.ler(
        'usuarioLogado',
        {}
      )

      this.dados = this.ler(
        'recompensas',
        null
      )

      if (!this.dados) {
        this.dados = JSON.parse(
          JSON.stringify(dadosIniciais)
        )

        localStorage.setItem(
          'recompensas',
          JSON.stringify(this.dados)
        )
      }

      this.agora = Date.now()
    },

    formatar(valor) {
      if (
        valor == null ||
        !Number.isFinite(Number(valor))
      ) {
        return '—'
      }

      return Number(valor).toLocaleString(
        'pt-BR',
        {
          maximumFractionDigits: 2
        }
      )
    },

    dataRegistro(item) {
      if (item.criadoEm) {
        return Date.parse(item.criadoEm)
      }

      const partes = String(
        item.data ?? ''
      ).split('/')

      if (partes.length !== 3) {
        return NaN
      }

      return new Date(
        Number(partes[2]),
        Number(partes[1]) - 1,
        Number(partes[0])
      ).getTime()
    },

    mostrarMensagem(texto, falha = false) {
      this.mensagem = texto
      this.erro = falha
    },

    abrirFormulario() {
      this.aberto = !this.aberto
      this.mensagem = ''
    },

    cancelar() {
      this.aberto = false
      this.peso = ''
      this.tipoResiduo = ''
      this.mensagem = ''
    },

    registrar() {
      const kg = Number(
        String(this.peso).replace(',', '.')
      )

      const material = this.materiais.find(
        item => item.nome === this.tipoResiduo
      )

      const local = this.condominio

      if (!this.usuario.email) {
        this.mostrarMensagem(
          'Entre na sua conta para registrar um descarte.',
          true
        )

        return
      }

      if (!material) {
        this.mostrarMensagem(
          'Selecione o tipo de material.',
          true
        )

        return
      }

      if (!Number.isFinite(kg) || kg <= 0) {
        this.mostrarMensagem(
          'Informe um peso válido.',
          true
        )

        return
      }

      if (!local) {
        this.mostrarMensagem(
          'Cadastre seu condomínio no perfil.',
          true
        )

        return
      }

      const atuais = this.ler(
        'recompensas',
        null
      )

      if (!atuais) {
        this.mostrarMensagem(
          'Não foi possível carregar os dados.',
          true
        )

        return
      }

      const pontos = Math.round(
        kg * material.pontosPorKg
      )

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

        usuarioEmail: this.usuario.email,

        usuarioNome: this.usuario.nome || 'Morador',

        apartamento: this.usuario.apartamento || '',

        foto: this.usuario.foto || ''
      }

      const registros = Array.isArray(atuais.historico)
        ? atuais.historico
        : []

      try {
        localStorage.setItem(
          'recompensas',
          JSON.stringify({
            ...atuais,

            saldoPontos:
              (Number(atuais.saldoPontos) || 0) +
              pontos,

            historico: [
              ...registros,
              registro
            ]
          })
        )

        this.carregar()

        window.dispatchEvent(
          new Event('recompensas-atualizadas')
        )

        this.aberto = false
        this.peso = ''
        this.tipoResiduo = ''

        this.mostrarMensagem(
          `Descarte registrado! Você ganhou ${pontos} pontos.`
        )
      } catch {
        this.mostrarMensagem(
          'Não foi possível salvar o descarte.',
          true
        )
      }
    }
  },

  mounted() {
    this.carregar()

    this.relogio = setInterval(() => {
      this.agora = Date.now()
    }, 15000)

    window.addEventListener(
      'storage',
      this.carregar
    )

    window.addEventListener(
      'usuario-atualizado',
      this.carregar
    )

    window.addEventListener(
      'recompensas-atualizadas',
      this.carregar
    )

    window.addEventListener(
      'focus',
      this.carregar
    )
  },

  beforeUnmount() {
    clearInterval(this.relogio)

    window.removeEventListener(
      'storage',
      this.carregar
    )

    window.removeEventListener(
      'usuario-atualizado',
      this.carregar
    )

    window.removeEventListener(
      'recompensas-atualizadas',
      this.carregar
    )

    window.removeEventListener(
      'focus',
      this.carregar
    )
  }
}
</script>