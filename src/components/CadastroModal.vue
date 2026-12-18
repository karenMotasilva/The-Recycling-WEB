<template>
  <Teleport to="body">
    <Transition name="popup">
      <div v-if="aberto" class="modal-fundo" @click.self="fechar">
        <div
          class="modal-cartao modal-cartao-abas"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tituloCadastro"
        >
          <!-- Abas superiores: Usuário / Administrador -->
          <div class="modal-abas" role="tablist">
            <button
              type="button"
              role="tab"
              class="modal-aba"
              :class="{ ativa: abaAtiva === 'usuario' }"
              :aria-selected="abaAtiva === 'usuario'"
              @click="trocarAba('usuario')"
            >
              Usuário
            </button>

            <button
              type="button"
              role="tab"
              class="modal-aba"
              :class="{ ativa: abaAtiva === 'administrador' }"
              :aria-selected="abaAtiva === 'administrador'"
              @click="trocarAba('administrador')"
            >
              Administrador
            </button>
          </div>

          <!-- Corpo interno do modal -->
          <div class="modal-corpo">
            <div class="modal-cabecalho">
              <div>
                <h3 id="tituloCadastro" class="modal-titulo">
                  <i
                    :class="
                      abaAtiva === 'usuario'
                        ? 'bi bi-person-plus-fill'
                        : 'bi bi-shield-lock-fill'
                    "
                  ></i>
                  {{
                    abaAtiva === 'usuario'
                      ? 'Cadastrar Usuário'
                      : 'Cadastrar Administrador'
                  }}
                </h3>
                <p class="modal-subtitulo">
                  {{
                    abaAtiva === 'usuario'
                      ? 'Crie sua conta de morador para acompanhar seus pontos.'
                      : 'Selecione um condomínio existente ou cadastre um novo condomínio.'
                  }}
                </p>
              </div>

              <button type="button" class="modal-fechar" aria-label="Fechar" @click="fechar">
                &times;
              </button>
            </div>

            <div v-if="erro" class="alerta alerta-erro">{{ erro }}</div>

            <form class="modal-formulario" @submit.prevent="enviarCadastro">
              <!-- Campos específicos da aba Usuário -->
              <template v-if="abaAtiva === 'usuario'">
                <div class="campo-formulario">
                  <label for="cad-nome">Nome completo <span class="campo-obrigatorio">*</span></label>
                  <input
                    id="cad-nome"
                    v-model="form.nome"
                    type="text"
                    placeholder="Seu nome"
                    required
                  />
                </div>

                <div class="campo-formulario">
                  <label for="cad-condominio">Condomínio <span class="campo-obrigatorio">*</span></label>
                  <select id="cad-condominio" v-model="form.condominio" required>
                    <option value="" disabled>Selecione o condomínio</option>
                    <option
                      v-for="cond in condominiosDisponiveis"
                      :key="cond.cnpj || cond.nome"
                      :value="cond.nome"
                    >
                      {{ cond.nome }}
                    </option>
                  </select>
                </div>
              </template>

              <!-- Campos específicos da aba Administrador (unificada com Condomínio) -->
              <template v-else>
                <div class="campo-formulario">
                  <label for="cad-adm-nome">Nome completo <span class="campo-obrigatorio">*</span></label>
                  <input
                    id="cad-adm-nome"
                    v-model="form.nome"
                    type="text"
                    placeholder="Nome completo do síndico ou administrador"
                    required
                  />
                </div>

                <div class="campo-formulario">
                  <label for="cad-adm-condominio">Condomínio <span class="campo-obrigatorio">*</span></label>
                  <select id="cad-adm-condominio" v-model="form.condominio" required>
                    <option value="" disabled>Selecione o condomínio</option>
                    <option
                      v-for="cond in condominiosDisponiveis"
                      :key="cond.cnpj || cond.nome"
                      :value="cond.nome"
                    >
                      {{ cond.nome }}
                    </option>
                    <option value="_novo_">+ Cadastrar outro condomínio</option>
                  </select>

                  <small v-if="condominioSelecionado" class="vinculo-valido">
                    <i class="bi bi-building-check"></i>
                    Condomínio selecionado: <strong>{{ condominioSelecionado.nome }}</strong>
                    <span v-if="condominioSelecionado.cnpj"> — CNPJ {{ condominioSelecionado.cnpj }}</span>
                  </small>
                </div>

                <template v-if="cadastrandoNovoCondominio">
                  <div class="campo-formulario">
                    <label for="cad-nome-cond">Nome do novo condomínio <span class="campo-obrigatorio">*</span></label>
                    <input
                      id="cad-nome-cond"
                      v-model="form.novoCondominio"
                      type="text"
                      placeholder="Ex: Condomínio Jardim Verde"
                      required
                    />
                  </div>

                  <div class="campo-formulario">
                    <label for="cad-cnpj">CNPJ <span class="campo-obrigatorio">*</span></label>
                    <input
                      id="cad-cnpj"
                      v-model="form.cnpj"
                      type="text"
                      inputmode="numeric"
                      maxlength="18"
                      placeholder="00.000.000/0000-00"
                      required
                      @input="formatarCnpj"
                    />
                  </div>
                </template>
              </template>

              <!-- Campos comuns às duas abas -->
              <div class="campo-formulario">
                <label for="cad-email">E-mail <span class="campo-obrigatorio">*</span></label>
                <input
                  id="cad-email"
                  v-model="form.email"
                  type="email"
                  placeholder="voce@exemplo.com"
                  required
                />
              </div>

              <div class="campo-formulario">
                <label for="cad-senha">Senha <span class="campo-obrigatorio">*</span></label>
                <div class="campo-senha">
                  <input
                    id="cad-senha"
                    v-model="form.senha"
                    :type="mostrarSenha ? 'text' : 'password'"
                    placeholder="Mínimo de 6 caracteres"
                    required
                  />
                  <button
                    type="button"
                    class="botao-olho"
                    tabindex="-1"
                    @click="mostrarSenha = !mostrarSenha"
                  >
                    <i :class="mostrarSenha ? 'bi bi-eye' : 'bi bi-eye-slash'"></i>
                  </button>
                </div>
              </div>

              <div class="campo-formulario">
                <label for="cad-confirmar">Confirmar senha <span class="campo-obrigatorio">*</span></label>
                <input
                  id="cad-confirmar"
                  v-model="form.confirmarSenha"
                  :type="mostrarSenha ? 'text' : 'password'"
                  placeholder="Repita a senha"
                  required
                />
              </div>

              <div class="modal-acoes">
                <button type="button" class="botao-secundario" @click="fechar">
                  Cancelar
                </button>
                <button type="submit" class="botao-principal">
                  Cadastrar
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script>
const CHAVE_CONDOMINIOS = 'condominiosCadastrados'

const CONDOMINIOS_PADRAO = [
  'Condomínio Jardim das Flores',
  'Condomínio Parque Verde',
  'Condomínio Vista Bela',
  'Condomínio Solar das Palmeiras'
]

export default {
  name: 'CadastroModal',

  props: {
    aberto: {
      type: Boolean,
      required: true
    }
  },

  emits: ['fechar', 'cadastrado'],

  data() {
    return {
      // Controla qual aba está selecionada no topo do modal ('usuario' | 'administrador')
      abaAtiva: 'usuario',
      condominiosDisponiveis: [],

      form: {
        nome: '',
        condominio: '',
        novoCondominio: '',
        cnpj: '',
        email: '',
        senha: '',
        confirmarSenha: ''
      },

      mostrarSenha: false,
      erro: ''
    }
  },

  computed: {
    cadastrandoNovoCondominio() {
      return this.abaAtiva === 'administrador' && this.form.condominio === '_novo_'
    },

    condominioSelecionado() {
      if (!this.form.condominio || this.form.condominio === '_novo_') {
        return null
      }

      return (
        this.condominiosDisponiveis.find(
          item => item.nome === this.form.condominio
        ) || null
      )
    }
  },

  watch: {
    aberto(estaAberto) {
      if (estaAberto) {
        this.carregarCondominios()
      } else {
        this.abaAtiva = 'usuario'
        this.limparFormulario()
      }
    },

    'form.condominio'(valor) {
      if (valor !== '_novo_') {
        this.form.novoCondominio = ''
        this.form.cnpj = ''
      }
    }
  },

  methods: {
    // Carrega os condomínios padrão mesclados com os salvos no localStorage (texto ou objeto)
    carregarCondominios() {
      let salvos = []
      try {
        const bruto = JSON.parse(localStorage.getItem(CHAVE_CONDOMINIOS) || '[]')
        salvos = Array.isArray(bruto) ? bruto : []
      } catch {
        salvos = []
      }

      const mapa = new Map()

      CONDOMINIOS_PADRAO.forEach(nome => {
        mapa.set(nome.trim().toLowerCase(), {
          nome,
          cnpj: '',
          responsavel: '',
          email: ''
        })
      })

      salvos.forEach(item => {
        const obj =
          typeof item === 'string'
            ? { nome: item.trim(), cnpj: '', responsavel: '', email: '' }
            : {
                nome: String(item?.nome || '').trim(),
                cnpj: item?.cnpj || '',
                responsavel: item?.responsavel || '',
                email: item?.email || ''
              }

        if (!obj.nome) return

        const chave = obj.nome.toLowerCase()
        if (mapa.has(chave)) {
          const existente = mapa.get(chave)
          mapa.set(chave, {
            ...existente,
            cnpj: obj.cnpj || existente.cnpj,
            responsavel: obj.responsavel || existente.responsavel,
            email: obj.email || existente.email
          })
        } else {
          mapa.set(chave, obj)
        }
      })

      this.condominiosDisponiveis = Array.from(mapa.values())
    },

    // Formata o CNPJ automaticamente (00.000.000/0000-00)
    formatarCnpj() {
      const numeros = this.form.cnpj.replace(/\D/g, '').slice(0, 14)
      this.form.cnpj = numeros
        .replace(/^(\d{2})(\d)/, '$1.$2')
        .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
        .replace(/\.(\d{3})(\d)/, '.$1/$2')
        .replace(/(\d{4})(\d)/, '$1-$2')
    },

    limparFormulario() {
      this.form.nome = ''
      this.form.condominio = ''
      this.form.novoCondominio = ''
      this.form.cnpj = ''
      this.form.email = ''
      this.form.senha = ''
      this.form.confirmarSenha = ''
      this.mostrarSenha = false
      this.erro = ''
    },

    trocarAba(novaAba) {
      this.abaAtiva = novaAba
      this.limparFormulario()
    },

    fechar() {
      this.abaAtiva = 'usuario'
      this.limparFormulario()
      this.$emit('fechar')
    },

    // Valida os campos e envia o cadastro conforme a aba ativa
    enviarCadastro() {
      this.erro = ''

      const nome = this.form.nome.trim()
      const emailDigitado = this.form.email.trim().toLowerCase()

      if (!nome) {
        this.erro = 'Informe seu nome completo.'
        return
      }

      if (!this.form.condominio) {
        this.erro = 'Selecione um condomínio.'
        return
      }

      if (this.cadastrandoNovoCondominio) {
        if (!this.form.novoCondominio.trim()) {
          this.erro = 'Informe o nome do novo condomínio.'
          return
        }

        const cnpjNumeros = this.form.cnpj.replace(/\D/g, '')
        if (cnpjNumeros.length !== 14) {
          this.erro = 'Informe um CNPJ válido com 14 dígitos.'
          return
        }
      }

      if (this.form.senha.length < 6) {
        this.erro = 'A senha precisa ter pelo menos 6 caracteres.'
        return
      }

      if (this.form.senha !== this.form.confirmarSenha) {
        this.erro = 'As senhas não conferem.'
        return
      }

      let usuarios = []
      try {
        const bruto = JSON.parse(localStorage.getItem('usuariosCadastrados') || '[]')
        usuarios = Array.isArray(bruto) ? bruto : []
      } catch {
        usuarios = []
      }

      if (
        usuarios.some(
          item => String(item.email || '').trim().toLowerCase() === emailDigitado
        )
      ) {
        this.erro = 'Este e-mail já está cadastrado.'
        return
      }

      if (this.abaAtiva === 'administrador') {
        if (this.cadastrandoNovoCondominio) {
          const nomeCondominio = this.form.novoCondominio.trim()
          const cnpjFormatado = this.form.cnpj.trim()
          const cnpjNumeros = cnpjFormatado.replace(/\D/g, '')

          if (
            this.condominiosDisponiveis.some(
              item => item.nome.toLowerCase() === nomeCondominio.toLowerCase()
            )
          ) {
            this.erro = 'Já existe um condomínio cadastrado com esse nome.'
            return
          }

          if (
            this.condominiosDisponiveis.some(
              item => item.cnpj && item.cnpj.replace(/\D/g, '') === cnpjNumeros
            )
          ) {
            this.erro = 'Já existe um condomínio cadastrado com esse CNPJ.'
            return
          }

          const novoCondominio = {
            nome: nomeCondominio,
            cnpj: cnpjFormatado,
            responsavel: nome,
            email: emailDigitado
          }

          const listaAtualizada = [...this.condominiosDisponiveis, novoCondominio]
          localStorage.setItem(CHAVE_CONDOMINIOS, JSON.stringify(listaAtualizada))
          this.condominiosDisponiveis = listaAtualizada

          this.$emit('cadastrado', {
            tipo: 'administrador',
            tipoUsuario: 'Administrador',
            nome,
            condominio: nomeCondominio,
            nomeCondominio,
            cnpj: cnpjFormatado,
            email: emailDigitado,
            senha: this.form.senha
          })
        } else {
          const condominioObj = this.condominioSelecionado
          if (!condominioObj) {
            this.erro = 'Selecione um condomínio válido.'
            return
          }

          this.$emit('cadastrado', {
            tipo: 'administrador',
            tipoUsuario: 'Administrador',
            nome,
            condominio: condominioObj.nome,
            nomeCondominio: condominioObj.nome,
            cnpj: condominioObj.cnpj || '',
            email: emailDigitado,
            senha: this.form.senha
          })
        }
      } else {
        const condominioObj = this.condominioSelecionado
        if (!condominioObj) {
          this.erro = 'Selecione um condomínio cadastrado na lista.'
          return
        }

        this.$emit('cadastrado', {
          tipo: 'usuario',
          tipoUsuario: 'Morador',
          nome,
          condominio: condominioObj.nome,
          nomeCondominio: condominioObj.nome,
          email: emailDigitado,
          senha: this.form.senha
        })
      }

      this.abaAtiva = 'usuario'
      this.limparFormulario()
    },

    aoPressionarEsc(event) {
      if (event.key === 'Escape' && this.aberto) {
        this.fechar()
      }
    }
  },

  mounted() {
    this.carregarCondominios()
    window.addEventListener('keydown', this.aoPressionarEsc)
  },

  beforeUnmount() {
    window.removeEventListener('keydown', this.aoPressionarEsc)
  }
}
</script>