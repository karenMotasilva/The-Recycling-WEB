<template>
  <Teleport to="body">
    <Transition name="popup">
      <div v-if="aberto" class="modal-fundo" @click.self="fechar">
        <div class="modal-cartao" role="dialog" aria-modal="true" aria-labelledby="tituloSenha">
          <div class="modal-cabecalho">
            <div>
              <h3 id="tituloSenha" class="modal-titulo">
                <i class="bi bi-key-fill"></i>
                Redefinir senha
              </h3>
              <p class="modal-subtitulo">
                {{
                  emailVerificado
                    ? 'E-mail confirmado! Digite sua nova senha.'
                    : 'Digite o e-mail exato cadastrado para liberar a redefinição.'
                }}
              </p>
            </div>

            <button type="button" class="modal-fechar" aria-label="Fechar" @click="fechar">
              &times;
            </button>
          </div>

          <div v-if="erro" class="alerta alerta-erro">{{ erro }}</div>

          <!-- Etapa 1: exibe apenas o campo de e-mail -->
          <form v-if="!emailVerificado" class="modal-formulario" @submit.prevent="verificarEmail">
            <div class="campo-formulario">
              <label for="rec-email">E-mail cadastrado <span class="campo-obrigatorio">*</span></label>
              <input
                id="rec-email"
                v-model="form.email"
                type="email"
                placeholder="voce@exemplo.com"
                required
              />
            </div>

            <div class="modal-acoes">
              <button type="button" class="botao-secundario" @click="fechar">
                Cancelar
              </button>
              <button type="submit" class="botao-principal">
                Verificar e-mail
              </button>
            </div>
          </form>

          <!-- Etapa 2: liberada somente após o e-mail bater exatamente -->
          <form v-else class="modal-formulario" @submit.prevent="redefinirSenha">
            <div class="campo-formulario">
              <label for="rec-email-confirmado">E-mail confirmado</label>
              <input id="rec-email-confirmado" v-model="form.email" type="email" readonly />
            </div>

            <div class="campo-formulario">
              <label for="rec-senha">Nova senha <span class="campo-obrigatorio">*</span></label>
              <div class="campo-senha">
                <input
                  id="rec-senha"
                  v-model="form.novaSenha"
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
              <label for="rec-confirmar">Confirmar nova senha <span class="campo-obrigatorio">*</span></label>
              <input
                id="rec-confirmar"
                v-model="form.confirmarSenha"
                :type="mostrarSenha ? 'text' : 'password'"
                placeholder="Repita a nova senha"
                required
              />
            </div>

            <div class="modal-acoes">
              <button type="button" class="botao-secundario" @click="fechar">
                Cancelar
              </button>
              <button type="submit" class="botao-principal">
                Salvar nova senha
              </button>
            </div>
          </form>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script>
export default {
  name: 'EsqueciSenhaModal',

  props: {
    aberto: {
      type: Boolean,
      required: true
    }
  },

  emits: ['fechar', 'senha-redefinida'],

  data() {
    return {
      // Libera os campos de nova senha apenas após confirmar o e-mail exato
      emailVerificado: false,

      form: {
        email: '',
        novaSenha: '',
        confirmarSenha: ''
      },

      mostrarSenha: false,
      erro: ''
    }
  },

  watch: {
    aberto(estaAberto) {
      if (!estaAberto) {
        this.limparFormulario()
      }
    },

    // Se o e-mail for alterado após a verificação, bloqueia novamente a redefinição
    'form.email'() {
      if (this.emailVerificado) {
        this.emailVerificado = false
        this.form.novaSenha = ''
        this.form.confirmarSenha = ''
      }
    }
  },

  methods: {
    lerUsuarios() {
      try {
        const salvos = JSON.parse(localStorage.getItem('usuariosCadastrados') || '[]')
        return Array.isArray(salvos) ? salvos : []
      } catch {
        return []
      }
    },

    limparFormulario() {
      this.emailVerificado = false
      this.form.email = ''
      this.form.novaSenha = ''
      this.form.confirmarSenha = ''
      this.mostrarSenha = false
      this.erro = ''
    },

    fechar() {
      this.limparFormulario()
      this.$emit('fechar')
    },

    // Etapa 1: só avança se o e-mail digitado for exatamente igual ao cadastrado
    verificarEmail() {
      this.erro = ''

      const emailDigitado = this.form.email.trim().toLowerCase()
      const usuarios = this.lerUsuarios()
      const existe =
        emailDigitado &&
        usuarios.some(
          item => String(item.email || '').trim().toLowerCase() === emailDigitado
        )

      if (!existe) {
        this.erro = 'E-mail não encontrado. Digite exatamente como foi cadastrado.'
        return
      }

      this.emailVerificado = true
    },

    // Etapa 2: salva a nova senha para o e-mail já validado
    redefinirSenha() {
      this.erro = ''

      if (this.form.novaSenha.length < 6) {
        this.erro = 'A nova senha precisa ter pelo menos 6 caracteres.'
        return
      }

      if (this.form.novaSenha !== this.form.confirmarSenha) {
        this.erro = 'As senhas não conferem.'
        return
      }

      const emailDigitado = this.form.email.trim().toLowerCase()
      const usuarios = this.lerUsuarios()
      const indice = usuarios.findIndex(
        item => String(item.email || '').trim().toLowerCase() === emailDigitado
      )

      if (indice === -1) {
        this.emailVerificado = false
        this.erro = 'E-mail não encontrado.'
        return
      }

      usuarios[indice].senha = this.form.novaSenha
      localStorage.setItem('usuariosCadastrados', JSON.stringify(usuarios))

      this.$emit('senha-redefinida', emailDigitado)
      this.limparFormulario()
    },

    aoPressionarEsc(event) {
      if (event.key === 'Escape' && this.aberto) {
        this.fechar()
      }
    }
  },

  mounted() {
    window.addEventListener('keydown', this.aoPressionarEsc)
  },

  beforeUnmount() {
    window.removeEventListener('keydown', this.aoPressionarEsc)
  }
}
</script>npm