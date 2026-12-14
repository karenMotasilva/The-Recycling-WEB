<script setup>
import { reactive, ref, computed, watch, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  aberto: {
    type: Boolean,
    required: true
  }
})

const emit = defineEmits(['fechar', 'cadastrado'])

// Controla qual aba está selecionada no topo do modal ('usuario' | 'condominio' | 'administrador')
const abaAtiva = ref('usuario')
const condominiosDisponiveis = ref([])

const form = reactive({
  nome: '',
  condominio: '',
  cnpj: '',
  email: '',
  senha: '',
  confirmarSenha: ''
})

const mostrarSenha = ref(false)
const erro = ref('')

// Carrega os condomínios já cadastrados (compatível com registros antigos em texto ou objeto)
function carregarCondominios() {
  const salvos = JSON.parse(localStorage.getItem('condominiosCadastrados') || '[]')
  condominiosDisponiveis.value = salvos.map(item =>
    typeof item === 'string' ? { nome: item, cnpj: '', responsavel: '' } : item
  )
}

// Cruza o nome completo digitado na aba Administrador com o responsável cadastrado no condomínio
const condominioVinculado = computed(() => {
  const nomeDigitado = form.nome.trim().toLowerCase()
  if (!nomeDigitado) return null

  return (
    condominiosDisponiveis.value.find(
      item => item.responsavel && item.responsavel.trim().toLowerCase() === nomeDigitado
    ) || null
  )
})

// Formata o CNPJ automaticamente (00.000.000/0000-00)
function formatarCnpj() {
  const numeros = form.cnpj.replace(/\D/g, '').slice(0, 14)
  form.cnpj = numeros
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2')
}

function limparFormulario() {
  form.nome = ''
  form.condominio = ''
  form.cnpj = ''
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

  if (abaAtiva.value === 'condominio') {
    const cnpjNumeros = form.cnpj.replace(/\D/g, '')
    if (cnpjNumeros.length !== 14) {
      erro.value = 'Informe um CNPJ válido com 14 dígitos.'
      return
    }
  }

  if (abaAtiva.value === 'administrador' && !condominioVinculado.value) {
    erro.value = 'Nenhum condomínio encontrado para este nome. Informe o mesmo nome completo do responsável cadastrado no condomínio.'
    return
  }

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

  if (abaAtiva.value === 'condominio') {
    const nomeCondominio = form.condominio.trim()
    const cnpjFormatado = form.cnpj.trim()

    if (
      condominiosDisponiveis.value.some(
        item => item.nome.toLowerCase() === nomeCondominio.toLowerCase()
      )
    ) {
      erro.value = 'Já existe um condomínio cadastrado com esse nome.'
      return
    }

    if (
      condominiosDisponiveis.value.some(
        item => item.cnpj && item.cnpj === cnpjFormatado
      )
    ) {
      erro.value = 'Já existe um condomínio cadastrado com esse CNPJ.'
      return
    }

    const novoCondominio = {
      nome: nomeCondominio,
      cnpj: cnpjFormatado,
      responsavel: form.nome.trim(),
      email: emailDigitado
    }

    const listaAtualizada = [...condominiosDisponiveis.value, novoCondominio]
    localStorage.setItem('condominiosCadastrados', JSON.stringify(listaAtualizada))
    condominiosDisponiveis.value = listaAtualizada

    emit('cadastrado', {
      tipo: 'condominio',
      nome: form.nome.trim(),
      condominio: nomeCondominio,
      cnpj: cnpjFormatado,
      email: emailDigitado,
      senha: form.senha
    })
  } else if (abaAtiva.value === 'administrador') {
    emit('cadastrado', {
      tipo: 'administrador',
      nome: form.nome.trim(),
      condominio: condominioVinculado.value.nome,
      cnpj: condominioVinculado.value.cnpj || '',
      email: emailDigitado,
      senha: form.senha
    })
  } else {
    emit('cadastrado', {
      tipo: 'usuario',
      nome: form.nome.trim(),
      condominio: form.condominio.trim(),
      email: emailDigitado,
      senha: form.senha
    })
  }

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
          <!-- Abas superiores: Usuário / Condomínio / Administrador -->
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
                        : abaAtiva === 'condominio'
                          ? 'bi bi-building-add'
                          : 'bi bi-shield-lock-fill'
                    "
                  ></i>
                  {{
                    abaAtiva === 'usuario'
                      ? 'Cadastrar Usuário'
                      : abaAtiva === 'condominio'
                        ? 'Cadastrar Condomínio'
                        : 'Cadastrar Administrador'
                  }}
                </h3>
                <p class="modal-subtitulo">
                  {{
                    abaAtiva === 'usuario'
                      ? 'Crie sua conta de morador para acompanhar seus pontos.'
                      : abaAtiva === 'condominio'
                        ? 'Cadastre o condomínio e o responsável na plataforma.'
                        : 'Informe o nome completo do responsável cadastrado no condomínio.'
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
                    <option
                      v-for="cond in condominiosDisponiveis"
                      :key="cond.cnpj || cond.nome"
                      :value="cond.nome"
                    />
                  </datalist>
                </div>
              </template>

              <!-- Campos específicos da aba Condomínio -->
              <template v-else-if="abaAtiva === 'condominio'">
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

                <div class="campo-formulario">
                  <label for="cad-responsavel">Nome do responsável <span class="campo-obrigatorio">*</span></label>
                  <input
                    id="cad-responsavel"
                    v-model="form.nome"
                    type="text"
                    placeholder="Nome completo do síndico ou administrador"
                    required
                  />
                </div>
              </template>

              <!-- Campos específicos da aba Administrador -->
              <template v-else>
                <div class="campo-formulario">
                  <label for="cad-adm-nome">Nome completo <span class="campo-obrigatorio">*</span></label>
                  <input
                    id="cad-adm-nome"
                    v-model="form.nome"
                    type="text"
                    placeholder="Mesmo nome completo cadastrado no condomínio"
                    required
                  />
                  <small v-if="form.nome.trim().length >= 3 && condominioVinculado" class="vinculo-valido">
                    <i class="bi bi-building-check"></i>
                    Condomínio vinculado: <strong>{{ condominioVinculado.nome }}</strong>
                  </small>
                  <small v-else-if="form.nome.trim().length >= 3" class="vinculo-invalido">
                    <i class="bi bi-exclamation-circle"></i>
                    Nenhum condomínio encontrado para este nome.
                  </small>
                </div>
              </template>

              <!-- Campos comuns às três abas -->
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