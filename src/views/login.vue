<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import CadastroModal from '../components/CadastroModal.vue'
import EsqueciSenhaModal from '../components/EsqueciSenhaModal.vue'

const router = useRouter()

// Controla o tipo de login selecionado: 'usuario' | 'administrador'
const perfilLogin = ref('usuario')

const email = ref('')
const senha = ref('')
const mostrarSenha = ref(false)
const erro = ref('')
const sucesso = ref('')

const modalCadastroAberto = ref(false)
const modalSenhaAberto = ref(false)

function selecionarPerfil(novoPerfil) {
  perfilLogin.value = novoPerfil
  erro.value = ''
  sucesso.value = ''
}

function fazerLogin() {
  erro.value = ''
  sucesso.value = ''

  const usuarios = JSON.parse(localStorage.getItem('usuariosCadastrados') || '[]')
  const contaEncontrada = usuarios.find(
    item => item.email === email.value.trim() && item.senha === senha.value
  )

  if (!contaEncontrada) {
    erro.value = 'E-mail ou senha inválidos.'
    return
  }

  const tipoConta = contaEncontrada.tipo || 'usuario'

  if (perfilLogin.value === 'administrador' && tipoConta !== 'administrador') {
    erro.value = 'Esta conta é de morador. Selecione a aba "Morador" para entrar.'
    return
  }

  if (perfilLogin.value === 'usuario' && tipoConta === 'administrador') {
    erro.value = 'Esta conta é de administrador. Selecione a aba "Administrador" para entrar.'
    return
  }
  const { senhaConta, ...dadosUsuario } = contaEncontrada
  localStorage.setItem('usuarioLogado', JSON.stringify(dadosUsuario))

 if(tipoConta === 'administrador'){
  router.push('/administrador')
 }else{
  router.push('/inicio')
 }
}

function aoCadastrar(dados) {
  const usuarios = JSON.parse(localStorage.getItem('usuariosCadastrados') || '[]')
  usuarios.push(dados)
  localStorage.setItem('usuariosCadastrados', JSON.stringify(usuarios))

  modalCadastroAberto.value = false
  erro.value = ''

  if (dados.tipo === 'administrador') {
    perfilLogin.value = 'administrador'
    sucesso.value = `Administrador vinculado ao ${dados.condominio} (Cód. ${dados.codigoCondominio})! Faça login abaixo.`
  } else {
    perfilLogin.value = 'usuario'
    sucesso.value = 'Cadastro realizado com sucesso! Faça login para continuar.'
  }

  email.value = dados.email
  senha.value = ''
}

function aoRedefinirSenha(emailAtualizado) {
  modalSenhaAberto.value = false
  erro.value = ''
  sucesso.value = 'Senha redefinida com sucesso! Entre com sua nova senha.'
  email.value = emailAtualizado
  senha.value = ''
}
</script>

<template>
  <div class="tela-login">
    <!-- Painel esquerdo com identidade visual -->
    <div class="login-lateral">
      <div class="login-marca">
        <img src="../assets/logo-marca.png" alt="Ícone The Recycling" class="logo-marca" />
        <img src="../assets/logo-nome.png" alt="The Recycling" class="logo-nome" />
        <p class="login-subtitulo">Gestão Inteligente de Reciclagem</p>
        <p class="login-slogan">Transformando resíduos em pontos, benefícios e impacto ESG.</p>
      </div>
    </div>

    <!-- Painel direito com formulário de login -->
    <div class="login-direita">
      <div class="login-formulario">
        <!-- Seletor de perfil: Morador / Administrador -->
        <div class="login-perfis" role="tablist">
          <button
            type="button"
            role="tab"
            class="login-perfil-btn"
            :class="{ ativo: perfilLogin === 'usuario' }"
            :aria-selected="perfilLogin === 'usuario'"
            @click="selecionarPerfil('usuario')"
          >
            <i class="bi bi-person-fill"></i>
            Morador
          </button>

          <button
            type="button"
            role="tab"
            class="login-perfil-btn"
            :class="{ ativo: perfilLogin === 'administrador' }"
            :aria-selected="perfilLogin === 'administrador'"
            @click="selecionarPerfil('administrador')"
          >
            <i class="bi bi-shield-lock-fill"></i>
            Administrador
          </button>
        </div>

        <h2>
          {{ perfilLogin === 'administrador' ? 'Acesso Administrativo' : 'Bem-vindo de volta' }}
        </h2>
        <p class="login-descricao">
          {{
            perfilLogin === 'administrador'
              ? 'Entre com seu e-mail administrativo para gerenciar os dados do condomínio.'
              : 'Entre com seu e-mail e senha para acompanhar sua reciclagem.'
          }}
        </p>

        <div v-if="erro" class="alerta alerta-erro">{{ erro }}</div>
        <div v-if="sucesso" class="alerta alerta-sucesso">{{ sucesso }}</div>

        <form @submit.prevent="fazerLogin">
          <div class="campo-formulario">
            <label for="login-email">E-mail <span class="campo-obrigatorio">*</span></label>
            <input
              id="login-email"
              v-model="email"
              type="email"
              placeholder="voce@exemplo.com"
              required
            />
          </div>

          <div class="campo-formulario">
            <label for="login-senha">Senha <span class="campo-obrigatorio">*</span></label>
            <div class="campo-senha">
              <input
                id="login-senha"
                v-model="senha"
                :type="mostrarSenha ? 'text' : 'password'"
                placeholder="Digite sua senha"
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

          <button type="submit" class="botao-principal">
            {{ perfilLogin === 'administrador' ? 'Entrar como Administrador' : 'Entrar' }}
          </button>
        </form>

        <div class="login-links">
          <button type="button" class="link-criar-conta" @click="modalCadastroAberto = true">
            Não tem conta? Cadastre-se
          </button>
          <button type="button" class="link-esqueci-senha" @click="modalSenhaAberto = true">
            Esqueci minha senha
          </button>
        </div>
      </div>

      <p class="login-rodape">© 2026 The Recycling — Todos os direitos reservados.</p>
    </div>

    <!-- Modais -->
    <CadastroModal
      :aberto="modalCadastroAberto"
      @fechar="modalCadastroAberto = false"
      @cadastrado="aoCadastrar"
    />

    <EsqueciSenhaModal
      :aberto="modalSenhaAberto"
      @fechar="modalSenhaAberto = false"
      @senha-redefinida="aoRedefinirSenha"
    />
  </div>
</template>