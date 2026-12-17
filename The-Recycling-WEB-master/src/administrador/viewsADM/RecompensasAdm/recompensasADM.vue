<template>
  <div class="pagina adm-recompensas">
    <div class="recompensas-cabecalho">
      <div>
        <h1>Gerenciamento de Recompensas</h1>
        <p>Cadastre e gerencie os benefícios disponíveis para os moradores.</p>
      </div>

      <button class="botao-adicionar" @click="abrirCadastro">
        + Nova recompensa
      </button>
    </div>

    <div class="recompensas-indicadores">
      <div class="indicador">
        <span>Recompensas cadastradas</span>
        <strong>{{ recompensas.length }}</strong>
      </div>

      <div class="indicador">
        <span>Recompensas ativas</span>
        <strong>{{ totalAtivas }}</strong>
      </div>

      <div class="indicador">
        <span>Unidades disponíveis</span>
        <strong>{{ totalEstoque }}</strong>
      </div>
    </div>

    <div v-if="formularioVisivel" class="formulario-recompensa">
      <div class="formulario-cabecalho">
        <h2>{{ editandoId ? 'Editar recompensa' : 'Cadastrar recompensa' }}</h2>
        <button class="botao-fechar" @click="fecharFormulario">×</button>
      </div>

      <form @submit.prevent="salvarRecompensa">
        <div class="campos-formulario">
          <div class="campo">
            <label>Nome da recompensa *</label>
            <input
              v-model="formulario.nome"
              type="text"
              placeholder="Ex.: Garrafa reutilizável"
              required
            />
          </div>

          <div class="campo">
            <label>Categoria *</label>
            <select v-model="formulario.categoria" required>
              <option value="" disabled>Selecione uma categoria</option>
              <option value="Acessórios">Acessórios</option>
              <option value="Casa e decoração">Casa e decoração</option>
              <option value="Alimentação">Alimentação</option>
              <option value="Descontos">Descontos</option>
              <option value="Outros">Outros</option>
            </select>
          </div>

          <div class="campo campo-completo">
            <label>Descrição *</label>
            <textarea
              v-model="formulario.descricao"
              placeholder="Descreva a recompensa..."
              rows="3"
              required
            ></textarea>
          </div>

          <div class="campo">
            <label>Pontos necessários *</label>
            <input
              v-model.number="formulario.pontos"
              type="number"
              min="1"
              placeholder="Ex.: 300"
              required
            />
          </div>

          <div class="campo">
            <label>Quantidade em estoque *</label>
            <input
              v-model.number="formulario.estoque"
              type="number"
              min="0"
              placeholder="Ex.: 10"
              required
            />
          </div>

          <div class="campo">
            <label>Ícone da recompensa</label>
            <input
              v-model="formulario.icone"
              type="text"
              maxlength="4"
              placeholder="🎁"
            />
          </div>
        </div>

        <div class="formulario-acoes">
          <button type="button" class="botao-cancelar" @click="fecharFormulario">
            Cancelar
          </button>

          <button type="submit" class="botao-salvar">
            {{ editandoId ? 'Salvar alterações' : 'Cadastrar recompensa' }}
          </button>
        </div>
      </form>
    </div>

    <div class="lista-cabecalho">
      <div>
        <h2>Recompensas cadastradas</h2>
        <p>Gerencie os benefícios oferecidos aos moradores.</p>
      </div>

      <select v-model="filtro" class="filtro-recompensas">
        <option value="Todas">Todas</option>
        <option value="Ativas">Ativas</option>
        <option value="Inativas">Inativas</option>
        <option value="Esgotadas">Esgotadas</option>
      </select>
    </div>

    <div v-if="recompensasFiltradas.length" class="lista-recompensas">
      <div
        v-for="item in recompensasFiltradas"
        :key="item.id"
        class="card-recompensa"
      >
        <div class="card-recompensa-topo">
          <div class="recompensa-icone">{{ item.icone || '🎁' }}</div>

          <span
            class="status-recompensa"
            :class="{
              'status-ativa': item.ativo && item.estoque > 0,
              'status-inativa': !item.ativo,
              'status-esgotada': item.ativo && item.estoque <= 0
            }"
          >
            {{
              !item.ativo
                ? 'Inativa'
                : item.estoque <= 0
                  ? 'Esgotada'
                  : 'Disponível'
            }}
          </span>
        </div>

        <span class="categoria-recompensa">{{ item.categoria }}</span>
        <h3>{{ item.nome }}</h3>
        <p class="descricao-recompensa">{{ item.descricao }}</p>

        <div class="informacoes-recompensa">
          <div>
            <span>Pontos necessários</span>
            <strong>{{ formatarNumero(item.pontos) }} pts</strong>
          </div>

          <div>
            <span>Estoque</span>
            <strong>{{ item.estoque }} unidades</strong>
          </div>
        </div>

        <div class="acoes-recompensa">
          <button class="botao-editar" @click="editarRecompensa(item)">
            Editar
          </button>

          <button
            class="botao-status"
            @click="alternarStatus(item)"
          >
            {{ item.ativo ? 'Desativar' : 'Ativar' }}
          </button>

          <button
            class="botao-excluir"
            @click="excluirRecompensa(item.id)"
          >
            Excluir
          </button>
        </div>
      </div>
    </div>

    <div v-else class="estado-vazio">
      <span>🎁</span>
      <h3>Nenhuma recompensa encontrada</h3>
      <p>
        {{
          recompensas.length
            ? 'Não existem recompensas nesta categoria de filtro.'
            : 'Cadastre a primeira recompensa para os moradores.'
        }}
      </p>

      <button
        v-if="!recompensas.length"
        class="botao-adicionar"
        @click="abrirCadastro"
      >
        + Cadastrar recompensa
      </button>
    </div>
  </div>
</template>

<script>
import './styleRecompensas.css'
const CHAVE_RECOMPENSAS = 'recompensasCadastradas'

export default {
  name: 'RecompensasADM',

  data() {
    return {
      recompensas: [],
      formularioVisivel: false,
      editandoId: null,
      filtro: 'Todas',

      formulario: {
        nome: '',
        categoria: '',
        descricao: '',
        pontos: '',
        estoque: '',
        icone: '🎁'
      }
    }
  },

  computed: {
    totalAtivas() {
      return this.recompensas.filter(item => item.ativo).length
    },

    totalEstoque() {
      return this.recompensas.reduce(
        (total, item) => total + Number(item.estoque || 0),
        0
      )
    },

    recompensasFiltradas() {
      if (this.filtro === 'Ativas') {
        return this.recompensas.filter(
          item => item.ativo && item.estoque > 0
        )
      }

      if (this.filtro === 'Inativas') {
        return this.recompensas.filter(item => !item.ativo)
      }

      if (this.filtro === 'Esgotadas') {
        return this.recompensas.filter(
          item => item.ativo && item.estoque <= 0
        )
      }

      return this.recompensas
    }
  },

  methods: {
    carregarRecompensas() {
      try {
        const dados = JSON.parse(
          localStorage.getItem(CHAVE_RECOMPENSAS) || '[]'
        )

        this.recompensas = Array.isArray(dados) ? dados : []
      } catch {
        this.recompensas = []
      }
    },

    salvarNoArmazenamento() {
      localStorage.setItem(
        CHAVE_RECOMPENSAS,
        JSON.stringify(this.recompensas)
      )

      window.dispatchEvent(new Event('recompensas-atualizadas'))
    },

    abrirCadastro() {
      this.limparFormulario()
      this.formularioVisivel = true
    },

    fecharFormulario() {
      this.formularioVisivel = false
      this.limparFormulario()
    },

    limparFormulario() {
      this.editandoId = null

      this.formulario = {
        nome: '',
        categoria: '',
        descricao: '',
        pontos: '',
        estoque: '',
        icone: '🎁'
      }
    },

    salvarRecompensa() {
      const nome = this.formulario.nome.trim()
      const descricao = this.formulario.descricao.trim()
      const pontos = Number(this.formulario.pontos)
      const estoque = Number(this.formulario.estoque)

      if (!nome || !descricao || !this.formulario.categoria) {
        alert('Preencha todos os campos obrigatórios.')
        return
      }

      if (!Number.isInteger(pontos) || pontos <= 0) {
        alert('Informe uma quantidade válida de pontos.')
        return
      }

      if (!Number.isInteger(estoque) || estoque < 0) {
        alert('Informe uma quantidade válida de estoque.')
        return
      }

      const dados = {
        nome,
        descricao,
        categoria: this.formulario.categoria,
        pontos,
        estoque,
        icone: this.formulario.icone.trim() || '🎁'
      }

      if (this.editandoId !== null) {
        const indice = this.recompensas.findIndex(
          item => item.id === this.editandoId
        )

        if (indice !== -1) {
          this.recompensas[indice] = {
            ...this.recompensas[indice],
            ...dados
          }
        }
      } else {
        this.recompensas.push({
          id: Date.now(),
          ...dados,
          ativo: true,
          criadoEm: new Date().toISOString()
        })
      }

      this.salvarNoArmazenamento()
      this.fecharFormulario()
    },

    editarRecompensa(item) {
      this.editandoId = item.id

      this.formulario = {
        nome: item.nome,
        categoria: item.categoria,
        descricao: item.descricao,
        pontos: item.pontos,
        estoque: item.estoque,
        icone: item.icone || '🎁'
      }

      this.formularioVisivel = true
      window.scrollTo({ top: 0, behavior: 'smooth' })
    },

    excluirRecompensa(id) {
      const confirmar = window.confirm(
        'Deseja realmente excluir esta recompensa?'
      )

      if (!confirmar) return

      this.recompensas = this.recompensas.filter(
        item => item.id !== id
      )

      this.salvarNoArmazenamento()
    },

    alternarStatus(item) {
      item.ativo = !item.ativo
      this.salvarNoArmazenamento()
    },

    formatarNumero(valor) {
      return Number(valor || 0).toLocaleString('pt-BR')
    }
  },

  mounted() {
    this.carregarRecompensas()
  }
}
</script>
