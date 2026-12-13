<script setup>
import { reactive, ref, watch, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  aberto: {
    type: Boolean,
    required: true
  }
})

const emit = defineEmits(['fechar', 'cadastrado'])

// Controla qual aba está selecionada no topo do modal ('usuario' ou 'condominio')
const abaAtiva = ref('usuario')
const condominiosDisponiveis = ref([])

const form = reactive({
  nome: '',
  condominio: '',
  email: '',
  senha: '',
  confirmarSenha: ''
})

const mostrarSenha = ref(false)
const erro = ref('')

// Carrega os condomínios já cadastrados para sugerir na aba de Usuário
function carregarCondominios() {
  condominiosDisponiveis.value = JSON.parse(
    localStorage.getItem('condominiosCadastrados') || '[]'
  )
}

function limparFormulario() {
  form.nome = ''
  form.condominio = ''
  form.email = ''
  form.senha = ''
  form.confirmarSenha = ''
  mostrarSenha.value = false
  erro.value = ''
}

function trocarAba(novaAba) {
  abaAtiva.value = novaAba
  limparFormulario()
}

function fechar() {
  abaAtiva.value = 'usuario'
  limparFormulario()
  emit('fechar')
}

// Valida os campos e envia o cadastro conforme o tipo da aba ativa
function enviarCadastro() {
  erro.value = ''

  if (form.senha.length < 6) {
    erro.value = 'A senha precisa ter pelo menos 6 caracteres.'
    return
  }

  if (form.senha !== form.confirmarSenha) {
    erro.value = 'As senhas não conferem.'
    return
  }

  const emailDigitado = form.email.trim()
  const usuarios = JSON.parse(localStorage.getItem('usuariosCadastrados') || '[]')

  if (usuarios.some(item => item.email === emailDigitado)) {
    erro.value = 'Este e-mail já está cadastrado.'
    return
  }

  emit('cadastrado', {
    tipo: abaAtiva.value,
    nome: form.nome.trim(),
    condominio: form.condominio.trim(),
    email: emailDigitado,
    senha: form.senha
  })

  abaAtiva.value = 'usuario'
  limparFormulario()
}

function aoPressionarEsc(event) {
  if (event.key === 'Escape' && props.aberto) fechar()
}

watch(() => props.aberto, (aberto) => {
  if (aberto) {
    carregarCondominios()
  } else {
    abaAtiva.value = 'usuario'
    limparFormulario()
  }
})

onMounted(() => window.addEventListener('keydown', aoPressionarEsc))
onUnmounted(() => window.removeEventListener('keydown', aoPressionarEsc))
</script>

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
          <!-- Abas superiores: Usuário / Condomínio -->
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
              :class="{ ativa: abaAtiva === 'condominio' }"
              :aria-selected="abaAtiva === 'condominio'"
              @click="trocarAba('condominio')"
            >
              Condomínio
            </button>
          </div>

          <!-- Corpo interno do modal -->
          <div class="modal-corpo">
            <div class="modal-cabecalho">
              <div>
                <h3 id="tituloCadastro" class="modal-titulo">
                  <i :class="abaAtiva === 'usuario' ? 'bi bi-person-plus-fill' : 'bi bi-building-add'"></i>
                  {{ abaAtiva === 'usuario' ? 'Cadastrar Usuário' : 'Cadastrar Condomínio' }}
                </h3>
                <p class="modal-subtitulo">
                  {{
                    abaAtiva === 'usuario'
                      ? 'Crie sua conta de morador para acompanhar seus pontos.'
                      : 'Cadastre o condomínio e o responsável na plataforma.'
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
                  <input id="cad-nome" v-model="form.nome" type="text" placeholder="Seu nome" required />
                </div>

                <div class="campo-formulario">
                  <label for="cad-condominio">Condomínio <span class="campo-obrigatorio">*</span></label>
                  <input
                    id="cad-condominio"
                    v-model="form.condominio"
                    type="text"
                    list="lista-condominios"
                    placeholder="Selecione ou digite o condomínio"
                    required
                  />
                  <datalist id="lista-condominios">
                    <option v-for="cond in condominiosDisponiveis" :key="cond" :value="cond" />
                  </datalist>
                </div>
              </template>

              <!-- Campos específicos da aba Condomínio -->
              <template v-else>
                <div class="campo-formulario">
                  <label for="cad-nome-cond">Nome do condomínio <span class="campo-obrigatorio">*</span></label>
                  <input
                    id="cad-nome-cond"
                    v-model="form.condominio"
                    type="text"
                    placeholder="Ex: Condomínio Jardim Verde"
                    required
                  />
                </div>

                <div class="campo-formulario">
                  <label for="cad-responsavel">Nome do responsável <span class="campo-obrigatorio">*</span></label>
                  <input
                    id="cad-responsavel"
                    v-model="form.nome"
                    type="text"
                    placeholder="Nome do síndico ou administrador"
                    required
                  />
                </div>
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