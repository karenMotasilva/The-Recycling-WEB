<script setup>
import { reactive, ref, watch, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  aberto: {
    type: Boolean,
    required: true
  }
})

const emit = defineEmits(['fechar', 'redefinida'])

// Libera os campos de nova senha apenas após confirmar o e-mail exato
const emailVerificado = ref(false)

const form = reactive({
  email: '',
  novaSenha: '',
  confirmarSenha: ''
})

const mostrarSenha = ref(false)
const erro = ref('')

function limparFormulario() {
  emailVerificado.value = false
  form.email = ''
  form.novaSenha = ''
  form.confirmarSenha = ''
  mostrarSenha.value = false
  erro.value = ''
}

function fechar() {
  limparFormulario()
  emit('fechar')
}

// Etapa 1: só avança se o e-mail digitado for estritamente igual ao cadastrado
function verificarEmail() {
  erro.value = ''

  const usuarios = JSON.parse(localStorage.getItem('usuariosCadastrados') || '[]')
  const existe = usuarios.some(item => item.email === form.email)

  if (!existe) {
    erro.value = 'E-mail não encontrado. Digite exatamente como foi cadastrado.'
    return
  }

  emailVerificado.value = true
}

// Etapa 2: salva a nova senha para o e-mail já validado
function redefinirSenha() {
  erro.value = ''

  if (form.novaSenha.length < 6) {
    erro.value = 'A nova senha precisa ter pelo menos 6 caracteres.'
    return
  }

  if (form.novaSenha !== form.confirmarSenha) {
    erro.value = 'As senhas não conferem.'
    return
  }

  const usuarios = JSON.parse(localStorage.getItem('usuariosCadastrados') || '[]')
  const indice = usuarios.findIndex(item => item.email === form.email)

  if (indice === -1) {
    emailVerificado.value = false
    erro.value = 'E-mail não encontrado.'
    return
  }

  usuarios[indice].senha = form.novaSenha
  localStorage.setItem('usuariosCadastrados', JSON.stringify(usuarios))

  emit('redefinida', form.email)
  limparFormulario()
}

// Se o e-mail for alterado após a verificação, bloqueia novamente a redefinição
watch(() => form.email, () => {
  if (emailVerificado.value) {
    emailVerificado.value = false
    form.novaSenha = ''
    form.confirmarSenha = ''
  }
})

function aoPressionarEsc(event) {
  if (event.key === 'Escape' && props.aberto) fechar()
}

watch(() => props.aberto, (aberto) => {
  if (!aberto) limparFormulario()
})

onMounted(() => window.addEventListener('keydown', aoPressionarEsc))
onUnmounted(() => window.removeEventListener('keydown', aoPressionarEsc))
</script>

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

          <!-- Etapa 2: liberada somente após o e-mail bater estritamente -->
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