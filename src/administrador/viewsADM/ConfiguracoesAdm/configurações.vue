<template>
  <div class="pagina adm-configuracoes">
    <div class="config-cabecalho">
      <div>
        <h1>Configurações</h1>
        <p>Gerencie as informações e preferências do painel administrativo.</p>
      </div>
    </div>

    <div class="config-layout">

      <div class="config-menu">
        <button
          v-for="aba in abas"
          :key="aba.id"
          :class="{ selecionada: abaSelecionada === aba.id }"
          @click="abaSelecionada = aba.id"
        >
          <span>{{ aba.icone }}</span>
          {{ aba.nome }}
        </button>
      </div>

      <div class="config-conteudo">

        <section v-if="abaSelecionada === 'condominio'" class="config-card">
          <div class="config-titulo">
            <div>
              <h2>Dados do condomínio</h2>
              <p>Informações do condomínio vinculado à administração.</p>
            </div>
            <span class="config-icone">🏢</span>
          </div>

          <div class="config-campos">
            <div class="config-campo">
              <label>Nome do condomínio</label>
              <input :value="condominio.nome" readonly />
            </div>

            <div class="config-campo">
              <label>CNPJ</label>
              <input :value="condominio.cnpj || 'Não informado'" readonly />
            </div>
          </div>

          <p class="config-aviso">
            Os dados do condomínio são obtidos do cadastro vinculado à conta administrativa.
          </p>
        </section>

        <section v-if="abaSelecionada === 'perfil'" class="config-card">
          <div class="config-titulo">
            <div>
              <h2>Perfil administrativo</h2>
              <p>Consulte as informações da conta que está acessando o painel.</p>
            </div>
            <span class="config-icone">👤</span>
          </div>

          <div class="config-campos">
            <div class="config-campo">
              <label>Nome</label>
              <input :value="administrador.nome || 'Não informado'" readonly />
            </div>

            <div class="config-campo">
              <label>E-mail</label>
              <input :value="administrador.email || 'Não informado'" readonly />
            </div>

            <div class="config-campo">
              <label>Tipo de acesso</label>
              <input value="Administrador" readonly />
            </div>
          </div>

          <p class="config-aviso">
            As informações do perfil são apenas para consulta nesta versão.
          </p>
        </section>

        <section v-if="abaSelecionada === 'preferencias'" class="config-card">
          <div class="config-titulo">
            <div>
              <h2>Preferências</h2>
              <p>Escolha como deseja utilizar o painel administrativo.</p>
            </div>
            <span class="config-icone">⚙️</span>
          </div>

          <div class="preferencia-item">
            <div>
              <strong>Notificações de novos descartes</strong>
              <p>Ativar avisos sobre novos registros de descarte.</p>
            </div>

            <input
              v-model="preferencias.notificacoesDescartes"
              type="checkbox"
              @change="salvarPreferencias"
            />
          </div>

          <div class="preferencia-item">
            <div>
              <strong>Notificações de resgates</strong>
              <p>Ativar avisos sobre resgates de recompensas.</p>
            </div>

            <input
              v-model="preferencias.notificacoesResgates"
              type="checkbox"
              @change="salvarPreferencias"
            />
          </div>

          <div class="preferencia-item">
            <div>
              <strong>Atualização automática</strong>
              <p>Atualizar as informações do painel ao retornar à página.</p>
            </div>

            <input
              v-model="preferencias.atualizacaoAutomatica"
              type="checkbox"
              @change="salvarPreferencias"
            />
          </div>

          <div class="preferencia-item">
            <div>
              <strong>Exibir mensagens de boas-vindas</strong>
              <p>Mostrar mensagens de apresentação no painel.</p>
            </div>

            <input
              v-model="preferencias.mensagensBoasVindas"
              type="checkbox"
              @change="salvarPreferencias"
            />
          </div>

          <p v-if="mensagem" class="config-sucesso">{{ mensagem }}</p>
        </section>

        <section v-if="abaSelecionada === 'gerenciamento'" class="config-card">
          <div class="config-titulo">
            <div>
              <h2>Gerenciamento</h2>
              <p>Gerencie as preferências armazenadas neste navegador.</p>
            </div>
            <span class="config-icone">🛠️</span>
          </div>

          <div class="gerenciamento-item">
            <div>
              <strong>Restaurar preferências</strong>
              <p>Voltar às opções iniciais de configuração do painel.</p>
            </div>

            <button class="botao-restaurar" @click="restaurarPreferencias">
              Restaurar
            </button>
          </div>

          <div class="gerenciamento-item">
            <div>
              <strong>Sair da conta</strong>
              <p>Encerrar o acesso ao painel administrativo.</p>
            </div>

            <button class="botao-sair" @click="sair">
              Sair
            </button>
          </div>
        </section>

      </div>
    </div>
  </div>
</template>

<script>
import './styleConfiguracao.css'
const CHAVE_CONFIGURACOES = 'configuracoesADM'

export default {
  name: 'ConfiguracoesADM',

  data() {
    return {
      abaSelecionada: 'condominio',

      abas: [
        { id: 'condominio', nome: 'Condomínio', icone: '🏢' },
        { id: 'perfil', nome: 'Perfil administrativo', icone: '👤' },
        { id: 'preferencias', nome: 'Preferências', icone: '⚙️' },
        { id: 'gerenciamento', nome: 'Gerenciamento', icone: '🛠️' }
      ],

      administrador: {},
      condominio: {
        nome: '',
        cnpj: ''
      },

      preferencias: {
        notificacoesDescartes: true,
        notificacoesResgates: true,
        atualizacaoAutomatica: true,
        mensagensBoasVindas: true
      },

      mensagem: ''
    }
  },

  methods: {
    ler(chave, padrao) {
      try {
        return JSON.parse(localStorage.getItem(chave)) ?? padrao
      } catch {
        return padrao
      }
    },

    carregarDados() {
      this.administrador = this.ler('usuarioLogado', {})

      this.condominio = {
        nome:
          this.administrador.condominio ||
          this.administrador.nomeCondominio ||
          'Não identificado',

        cnpj: this.administrador.cnpj || ''
      }

      const dadosSalvos = this.ler(CHAVE_CONFIGURACOES, null)

      if (dadosSalvos) {
        this.preferencias = {
          ...this.preferencias,
          ...dadosSalvos
        }
      }
    },

    salvarPreferencias() {
      localStorage.setItem(
        CHAVE_CONFIGURACOES,
        JSON.stringify(this.preferencias)
      )

      this.mensagem = 'Preferências salvas com sucesso!'

      window.setTimeout(() => {
        this.mensagem = ''
      }, 2500)
    },

    restaurarPreferencias() {
      const confirmar = window.confirm(
        'Deseja restaurar as preferências para os valores iniciais?'
      )

      if (!confirmar) return

      this.preferencias = {
        notificacoesDescartes: true,
        notificacoesResgates: true,
        atualizacaoAutomatica: true,
        mensagensBoasVindas: true
      }

      this.salvarPreferencias()
    },

    sair() {
      const confirmar = window.confirm(
        'Deseja realmente sair da conta?'
      )

      if (confirmar) {
        this.$router.push('/login')
      }
    }
  },

  mounted() {
    this.carregarDados()
  }
}
</script>

<style scoped>

</style>