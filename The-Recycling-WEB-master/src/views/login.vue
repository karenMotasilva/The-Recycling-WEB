<template>
  <div class="tela-login">
    <!-- Painel esquerdo com identidade visual -->
    <div class="login-lateral">
      <div class="login-marca">
        <img src="../assets/logo-marca.png" alt="Ícone The Recycling" class="logo-marca" />
        <img src="../assets/logo-nome.png" alt="The Recycling" class="logo-nome" />
        <p class="login-subtitulo">Gestão Inteligente de Reciclagem</p>
        <p class="login-slogan">Transformando resíduos em pontos, benefícios e impacto.</p>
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
          {{ perfilLogin === 'administrador' ? 'Acesso Administrativo' : 'Bem-vindo' }}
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

<script>
import CadastroModal from '../components/CadastroModal.vue'
import EsqueciSenhaModal from '../components/EsqueciSenhaModal.vue'

export default {
  name: 'Login',

  components: {
    CadastroModal,
    EsqueciSenhaModal
  },

  data() {
    return {
      // Controla o tipo de login selecionado: 'usuario' | 'administrador'
      perfilLogin: 'usuario',

      email: '',
      senha: '',
      mostrarSenha: false,
      erro: '',
      sucesso: '',

      modalCadastroAberto: false,
      modalSenhaAberto: false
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

    selecionarPerfil(novoPerfil) {
      this.perfilLogin = novoPerfil
      this.erro = ''
      this.sucesso = ''
    },

    fazerLogin() {
      this.erro = ''
      this.sucesso = ''

      const emailDigitado = this.email.trim().toLowerCase()
      const usuarios = this.lerUsuarios()
      const contaEncontrada = usuarios.find(
        item =>
          String(item.email || '').trim().toLowerCase() === emailDigitado &&
          item.senha === this.senha
      )

      if (!contaEncontrada) {
        this.erro = 'E-mail ou senha inválidos.'
        return
      }

      const tipoConta = contaEncontrada.tipo || 'usuario'

      if (this.perfilLogin === 'administrador' && tipoConta !== 'administrador') {
        this.erro = 'Esta conta é de morador. Selecione a aba "Morador" para entrar.'
        return
      }

      if (this.perfilLogin === 'usuario' && tipoConta === 'administrador') {
        this.erro = 'Esta conta é de administrador. Selecione a aba "Administrador" para entrar.'
        return
      }

      const dadosUsuario = { ...contaEncontrada }
      delete dadosUsuario.senha

      const condominioConta = contaEncontrada.nomeCondominio || contaEncontrada.condominio || ''
      dadosUsuario.email = emailDigitado
      dadosUsuario.condominio = condominioConta
      dadosUsuario.nomeCondominio = condominioConta
      dadosUsuario.tipoUsuario =
        contaEncontrada.tipoUsuario ||
        (tipoConta === 'administrador' ? 'Administrador' : 'Morador')

      localStorage.setItem('usuarioLogado', JSON.stringify(dadosUsuario))
      window.dispatchEvent(new Event('usuario-atualizado'))

      if (tipoConta === 'administrador') {
        this.$router.push('/administrador')
      } else {
        this.$router.push('/inicio')
      }
    },

    aoCadastrar(dados) {
      const usuarios = this.lerUsuarios()
      usuarios.push(dados)
      localStorage.setItem('usuariosCadastrados', JSON.stringify(usuarios))

      this.modalCadastroAberto = false
      this.erro = ''

      if (dados.tipo === 'administrador') {
        this.perfilLogin = 'administrador'
        this.sucesso = dados.codigoCondominio
          ? `Administrador vinculado ao ${dados.condominio} (Cód. ${dados.codigoCondominio})! Faça login abaixo.`
          : `Administrador vinculado ao ${dados.condominio}! Faça login abaixo.`
      } else {
        this.perfilLogin = 'usuario'
        this.sucesso = 'Cadastro realizado com sucesso! Faça login para continuar.'
      }

      this.email = dados.email
      this.senha = ''
    },

    aoRedefinirSenha(emailAtualizado) {
      this.modalSenhaAberto = false
      this.erro = ''
      this.sucesso = 'Senha redefinida com sucesso! Entre com sua nova senha.'
      this.email = emailAtualizado
      this.senha = ''
    }
  }
}
</script>