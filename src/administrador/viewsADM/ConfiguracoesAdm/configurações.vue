<template>
  <div class="pagina-configuracoes">

    <!-- Cabeçalho da página -->
    <div class="config-cabecalho">
      <div>
        <h1>Configurações</h1>
        <p>Gerencie as informações e preferências do condomínio.</p>
      </div>
    </div>

    <!-- Mensagem de confirmação -->
    <div
      v-if="mensagem"
      class="config-mensagem"
      :class="tipoMensagem"
    >
      {{ mensagem }}
    </div>

    <!-- Dados do condomínio -->
    <section class="config-card">

      <div class="config-card-cabecalho">
        <div class="config-icone">
          <i class="bi bi-building"></i>
        </div>

        <div>
          <h2>Dados do condomínio</h2>
          <p>Informações gerais do condomínio cadastrado.</p>
        </div>
      </div>

      <form @submit.prevent="salvarConfiguracoes">

        <div class="config-grid">

          <div class="config-campo">
            <label>Nome do condomínio</label>

            <input
              type="text"
              v-model="configuracoes.nomeCondominio"
              placeholder="Nome do condomínio"
              required
            />
          </div>

          <div class="config-campo">
            <label>Endereço</label>

            <input
              type="text"
              v-model="configuracoes.endereco"
              placeholder="Endereço do condomínio"
            />
          </div>

          <div class="config-campo">
            <label>Cidade</label>

            <input
              type="text"
              v-model="configuracoes.cidade"
              placeholder="Cidade"
            />
          </div>

          <div class="config-campo">
            <label>Telefone para contato</label>

            <input
              type="text"
              v-model="configuracoes.telefone"
              placeholder="(00) 00000-0000"
            />
          </div>

        </div>

        <div class="config-acoes">
          <button type="submit" class="config-botao">
            <i class="bi bi-check-lg"></i>
            Salvar alterações
          </button>
        </div>

      </form>

    </section>

    <!-- Configurações da coleta seletiva -->
    <section class="config-card">

      <div class="config-card-cabecalho">
        <div class="config-icone">
          <i class="bi bi-recycle"></i>
        </div>

        <div>
          <h2>Coleta seletiva</h2>
          <p>Configure as informações sobre a coleta no condomínio.</p>
        </div>
      </div>

      <form @submit.prevent="salvarConfiguracoes">

        <div class="config-grid">

          <div class="config-campo">
            <label>Horário de coleta</label>

            <input
              type="time"
              v-model="configuracoes.horarioColeta"
            />
          </div>

          <div class="config-campo">
            <label>Local de descarte</label>

            <input
              type="text"
              v-model="configuracoes.localDescarte"
              placeholder="Ex: Área de coleta seletiva"
            />
          </div>

        </div>

        <div class="config-campo config-dias">
          <label>Dias de coleta</label>

          <div class="dias-lista">

            <label
              v-for="dia in diasSemana"
              :key="dia"
              class="dia-opcao"
            >
              <input
                type="checkbox"
                :value="dia"
                v-model="configuracoes.diasColeta"
              />

              <span>{{ dia }}</span>
            </label>

          </div>
        </div>

        <div class="config-acoes">
          <button type="submit" class="config-botao">
            <i class="bi bi-check-lg"></i>
            Salvar alterações
          </button>
        </div>

      </form>

    </section>

    <!-- Categorias de materiais recicláveis -->
    <section class="config-card">

      <div class="config-card-cabecalho">
        <div class="config-icone">
          <i class="bi bi-box-seam"></i>
        </div>

        <div>
          <h2>Materiais recicláveis</h2>
          <p>Gerencie as categorias utilizadas na reciclagem.</p>
        </div>
      </div>

      <div class="categorias-lista">

        <div
          v-for="(categoria, index) in configuracoes.categorias"
          :key="index"
          class="categoria-item"
        >
          <div>
            <i class="bi bi-recycle"></i>
            <span>{{ categoria }}</span>
          </div>

          <button
            type="button"
            class="categoria-remover"
            @click="removerCategoria(index)"
            title="Remover categoria"
          >
            <i class="bi bi-trash"></i>
          </button>
        </div>

      </div>

      <div class="categoria-adicionar">

        <input
          type="text"
          v-model="novaCategoria"
          placeholder="Digite uma nova categoria"
          @keyup.enter="adicionarCategoria"
        />

        <button
          type="button"
          class="config-botao"
          @click="adicionarCategoria"
        >
          <i class="bi bi-plus-lg"></i>
          Adicionar
        </button>

      </div>

    </section>

    <!-- Critérios de pontuação -->
    <section class="config-card">

      <div class="config-card-cabecalho">
        <div class="config-icone">
          <i class="bi bi-star"></i>
        </div>

        <div>
          <h2>Critérios de pontuação</h2>
          <p>Defina a quantidade de pontos por material reciclado.</p>
        </div>
      </div>

      <form @submit.prevent="salvarConfiguracoes">

        <div class="config-campo config-pontuacao">
          <label>Pontos por quilo reciclado</label>

          <div class="config-pontos-input">
            <input
              type="number"
              min="1"
              v-model.number="configuracoes.pontosPorKg"
              required
            />

            <span>pontos / kg</span>
          </div>

          <small>
            Os pontos são utilizados como critério de referência
            para a pontuação dos descartes.
          </small>
        </div>

        <div class="config-acoes">
          <button type="submit" class="config-botao">
            <i class="bi bi-check-lg"></i>
            Salvar alterações
          </button>
        </div>

      </form>

    </section>

    <!-- Informações da conta administrativa -->
    <section class="config-card">

      <div class="config-card-cabecalho">
        <div class="config-icone">
          <i class="bi bi-person-gear"></i>
        </div>

        <div>
          <h2>Conta administrativa</h2>
          <p>Informações do administrador conectado.</p>
        </div>
      </div>

      <div class="config-grid">

        <div class="config-campo">
          <label>Nome do administrador</label>

          <input
            type="text"
            :value="usuario.nome || 'Não informado'"
            disabled
          />
        </div>

        <div class="config-campo">
          <label>E-mail</label>

          <input
            type="email"
            :value="usuario.email || 'Não informado'"
            disabled
          />
        </div>

        <div class="config-campo">
          <label>Tipo de conta</label>

          <input
            type="text"
            value="Administrador"
            disabled
          />
        </div>

      </div>

      <div class="config-aviso">
        <i class="bi bi-info-circle"></i>
        <span>
          As informações da conta são exibidas conforme os dados
          cadastrados no sistema.
        </span>
      </div>

    </section>

  </div>
</template>

<script>
import './styleConfiguracao.css'
export default {
  name: 'ConfiguracoesADM',

  // Dados utilizados pela página
  data() {
    return {
      usuario: {},

      mensagem: '',
      tipoMensagem: 'sucesso',

      novaCategoria: '',

      // Dias disponíveis para a coleta
      diasSemana: [
        'Segunda-feira',
        'Terça-feira',
        'Quarta-feira',
        'Quinta-feira',
        'Sexta-feira',
        'Sábado',
        'Domingo'
      ],

      // Configurações iniciais
      configuracoes: {
        nomeCondominio: '',
        endereco: '',
        cidade: '',
        telefone: '',
        horarioColeta: '',
        localDescarte: '',
        diasColeta: [],
        categorias: [
          'Papel',
          'Plástico',
          'Vidro',
          'Metal'
        ],
        pontosPorKg: 10
      }
    }
  },

  methods: {

    // Lê os dados armazenados no localStorage
    lerDados(chave, padrao) {
      try {
        return JSON.parse(localStorage.getItem(chave)) ?? padrao
      } catch {
        return padrao
      }
    },

    // Carrega as informações salvas
    carregarConfiguracoes() {

      // Recupera o administrador logado
      this.usuario = this.lerDados('usuarioLogado', {})

      // Recupera as configurações anteriores
      const dados = this.lerDados('configuracoesADM', {})

      // Mantém os dados existentes e completa os campos
      // que ainda não possuem informações
      this.configuracoes = {
        ...this.configuracoes,
        ...dados
      }

      // Utiliza o condomínio da conta quando ainda
      // não existe um nome salvo nas configurações
      if (!this.configuracoes.nomeCondominio) {
        this.configuracoes.nomeCondominio =
          this.usuario.nomeCondominio || ''
      }
    },

    // Salva as configurações no navegador
    salvarConfiguracoes() {

      try {

        localStorage.setItem(
          'configuracoesADM',
          JSON.stringify(this.configuracoes)
        )

        // Avisa outras páginas que as configurações mudaram
        window.dispatchEvent(
          new Event('configuracoes-atualizadas')
        )

        this.mensagem = 'Configurações salvas com sucesso!'
        this.tipoMensagem = 'sucesso'

      } catch {

        this.mensagem = 'Não foi possível salvar as configurações.'
        this.tipoMensagem = 'erro'

      }
    },

    // Adiciona uma nova categoria de material
    adicionarCategoria() {

      const categoria = this.novaCategoria.trim()

      if (!categoria) return

      // Evita categorias repetidas
      const existe = this.configuracoes.categorias.some(
        item => item.toLowerCase() === categoria.toLowerCase()
      )

      if (existe) {
        this.mensagem = 'Essa categoria já está cadastrada.'
        this.tipoMensagem = 'erro'
        return
      }

      this.configuracoes.categorias.push(categoria)

      this.novaCategoria = ''

      // Salva a lista atualizada
      this.salvarConfiguracoes()
    },

    // Remove uma categoria da lista
    removerCategoria(index) {

      this.configuracoes.categorias.splice(index, 1)

      // Salva a lista atualizada
      this.salvarConfiguracoes()
    }
  },

  // Executado quando a página é carregada
  mounted() {
    this.carregarConfiguracoes()
  }
}
</script>

