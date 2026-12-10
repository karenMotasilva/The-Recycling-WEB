<script setup>
import { reactive, ref, watch, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  aberto: {
    type: Boolean,
    required: true
  }
})

const emit = defineEmits(['fechar', 'cadastrado'])

const form = reactive({
  nome: '',
  email: '',
  senha: '',
  confirmarSenha: ''
})

const mostrarSenha = ref(false)
const erro = ref('')
const carregando = ref(false)

function limparFormulario() {
  form.nome = ''
  form.email = ''
  form.senha = ''
  form.confirmarSenha = ''
  mostrarSenha.value = false
  erro.value = ''
}

function fechar() {
  if (carregando.value) return
  limparFormulario()
  emit('fechar')
}

async function enviarCadastro() {
  erro.value = ''

  if (form.senha.length < 6) {
    erro.value = 'A senha precisa ter pelo menos 6 caracteres.'
    return
  }

  if (form.senha !== form.confirmarSenha) {
    erro.value = 'As senhas não conferem.'
    return
  }

  carregando.value = true

  try {
    emit('cadastrado', {
      nome: form.nome.trim(),
      email: form.email.trim().toLocaleLowerCase(),
      senha: form.senha
    })
    limparFormulario()
  } catch (e) {
    erro.value = e.message || 'Não foi possível concluir o cadastro.'
  } finally {
    carregando.value = false
  }
}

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
        <div class="modal-cartao" role="dialog" aria-modal="true" aria-labelledby="tituloCadastro">
          <div class="modal-cabecalho">
            <div>
              <h3 id="tituloCadastro" class="modal-titulo">
                <i class="bi bi-person-plus-fill"></i>
                Criar conta
              </h3>
              <p class="modal-subtitulo">Preencha seus dados para começar a reciclar.</p>
            </div>

            <button type="button" class="modal-fechar" aria-label="Fechar" @click="fechar">
              &times;
            </button>
          </div>

          <div v-if="erro" class="modal-erro">{{ erro }}</div>

          <form class="modal-formulario" @submit.prevent="enviarCadastro">
            <div class="modal-campo">
              <label for="cad-nome">Nome completo <span class="obrigatorio">*</span></label>
              <input
                id="cad-nome"
                v-model="form.nome"
                type="text"
                placeholder="Seu nome"
                required
              />
            </div>

            <div class="modal-campo">
              <label for="cad-email">E-mail <span class="obrigatorio">*</span></label>
              <input
                id="cad-email"
                v-model="form.email"
                type="email"
                placeholder="voce@exemplo.com"
                required
              />
            </div>

            <div class="modal-campo">
              <label for="cad-senha">Senha <span class="obrigatorio">*</span></label>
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

            <div class="modal-campo">
              <label for="cad-confirmar">Confirmar senha <span class="obrigatorio">*</span></label>
              <input
                id="cad-confirmar"
                v-model="form.confirmarSenha"
                :type="mostrarSenha ? 'text' : 'password'"
                placeholder="Repita a senha"
                required
              />
            </div>

            <div class="modal-acoes">
              <button
                type="button"
                class="btn-cancelar"
                :disabled="carregando"
                @click="fechar"
              >
                Cancelar
              </button>
              <button
                type="submit"
                class="btn-cadastrar"
                :disabled="carregando"
              >
                {{ carregando ? 'Cadastrando...' : 'Cadastrar' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-fundo {
  position: fixed;
  inset: 0;
  z-index: 9999;
  background-color: rgba(18, 59, 70, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.modal-cartao {
  width: 100%;
  max-width: 440px;
  background-color: var(--branco, #FFFFFF);
  color: var(--texto-principal, #26383D);
  border: 1px solid var(--borda, #DCE8EA);
  border-radius: var(--raio-cartao, 16px);
  box-shadow: 0 12px 32px rgba(18, 59, 70, 0.22);
  padding: 28px;
}

.modal-cabecalho {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 20px;
}

.modal-titulo {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 22px;
  font-weight: 700;
  color: var(--azul-profundo, #123B46);
  margin: 0 0 4px;
}

.modal-titulo i {
  color: var(--verde-azulado, #087F8C);
}

.modal-subtitulo {
  font-size: 13px;
  color: var(--texto-secundario, #7B898D);
  margin: 0;
}

.modal-fechar {
  background: transparent;
  border: none;
  font-size: 26px;
  line-height: 1;
  color: var(--texto-secundario, #7B898D);
  padding: 0 4px;
}

.modal-fechar:hover {
  color: var(--azul-profundo, #123B46);
}

.modal-formulario {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.modal-campo {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.modal-campo label {
  font-size: 14px;
  font-weight: 700;
  color: var(--texto-principal, #26383D);
}

.obrigatorio {
  color: #D94B4B;
}

.modal-campo input {
  width: 100%;
  padding: 12px 14px;
  background-color: var(--branco, #FFFFFF);
  color: var(--texto-principal, #26383D);
  border: 1px solid var(--borda, #DCE8EA);
  border-radius: var(--raio-botao, 10px);
  outline: none;
  box-sizing: border-box;
}

.modal-campo input::placeholder {
  color: var(--texto-secundario, #7B898D);
}

.modal-campo input:focus {
  border-color: var(--verde-azulado, #087F8C);
  box-shadow: 0 0 0 3px rgba(8, 127, 140, 0.14);
}

.campo-senha {
  position: relative;
}

.campo-senha input {
  padding-right: 42px;
}

.botao-olho {
  position: absolute;
  top: 50%;
  right: 12px;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: var(--texto-secundario, #7B898D);
  font-size: 18px;
}

.modal-erro {
  background-color: #FDE8E8;
  color: #B42318;
  padding: 10px 14px;
  border-radius: var(--raio-botao, 10px);
  font-size: 13px;
  margin-bottom: 14px;
}

.modal-acoes {
  display: flex;
  gap: 12px;
  margin-top: 8px;
}

.btn-cancelar,
.btn-cadastrar {
  flex: 1;
  padding: 12px 18px;
  border-radius: var(--raio-botao, 10px);
  font-weight: 700;
  font-size: 14px;
  transition: 0.2s;
}

.btn-cancelar {
  background-color: var(--branco, #FFFFFF);
  color: var(--verde-azulado, #087F8C);
  border: 1px solid var(--verde-azulado, #087F8C);
}

.btn-cancelar:hover:not(:disabled) {
  background-color: var(--verde-menta, #BFE9DE);
}

.btn-cadastrar {
  background-color: var(--verde-azulado, #087F8C);
  color: var(--branco, #FFFFFF);
  border: none;
}

.btn-cadastrar:hover:not(:disabled) {
  background-color: var(--azul-profundo, #123B46);
}

.btn-cancelar:disabled,
.btn-cadastrar:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.popup-enter-active,
.popup-leave-active {
  transition: opacity 0.2s ease;
}

.popup-enter-from,
.popup-leave-to {
  opacity: 0;
}
</style>
