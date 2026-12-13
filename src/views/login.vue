<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import CadastroModal from '../components/CadastroModal.vue'
import EsqueciSenhaModal from '../components/EsqueciSenhaModal.vue'

const router = useRouter()

const email = ref('')
const senha = ref('')
const mostrarSenha = ref(false)
const erro = ref('')
const sucesso = ref('')
const mostrarCadastro = ref(false)
const mostrarEsqueciSenha = ref(false)

// Salva o cadastro (Usuário ou Condomínio) e preenche o e-mail no login
function aoCadastrar(novoCadastro) {
  const usuarios = JSON.parse(localStorage.getItem('usuariosCadastrados') || '[]')
  usuarios.push(novoCadastro)
  localStorage.setItem('usuariosCadastrados', JSON.stringify(usuarios))

  // Se o cadastro for de um condomínio, registra na lista para sugestão aos usuários
  if (novoCadastro.tipo === 'condominio' && novoCadastro.condominio) {
    const condominios = JSON.parse(localStorage.getItem('condominiosCadastrados') || '[]')
    if (!condominios.includes(novoCadastro.condominio)) {
      condominios.push(novoCadastro.condominio)
      localStorage.setItem('condominiosCadastrados', JSON.stringify(condominios))
    }
  }

  mostrarCadastro.value = false
  erro.value = ''
  email.value = novoCadastro.email
  senha.value = ''
  sucesso.value =
    novoCadastro.tipo === 'condominio'
      ? `Condomínio ${novoCadastro.condominio} cadastrado! Agora faça login.`
      : `Conta criada para ${novoCadastro.nome}! Agora faça login.`
}

function aoRedefinirSenha(emailRedefinido) {
  mostrarEsqueciSenha.value = false
  erro.value = ''
  email.value = emailRedefinido
  senha.value = ''
  sucesso.value = 'Senha atualizada com sucesso! Agora faça login.'
}

// Autentica com e-mail e senha exatos e redireciona para a tela inicial
function fazerLogin() {
  erro.value = ''
  sucesso.value = ''

  if (!email.value || !senha.value) {
    erro.value = 'Preencha e-mail e senha.'
    return
  }

  const usuarios = JSON.parse(localStorage.getItem('usuariosCadastrados') || '[]')

  const usuario = usuarios.find(item =>
    item.email === email.value.trim() &&
    item.senha === senha.value
  )

  if (!usuario) {
    erro.value = 'E-mail ou senha inválidos.'
    return
  }

  localStorage.setItem(
    'usuarioLogado',
    JSON.stringify({
      tipo: usuario.tipo || 'usuario',
      nome: usuario.nome,
      condominio: usuario.condominio,
      email: usuario.email
    })
  )

  router.push('/inicio')
}
</script>

<template>
  <div class="tela-login">
    <div class="login-lateral">
      <div class="login-marca">
        <img
          src="../assets/logo-marca.png"
          alt="Logo The Recycling"
          class="logo-marca"
        />
        <img
          src="../assets/logo-nome.png"
          alt="Logo The Recycling"
          class="logo-nome"
        />

        <p class="login-subtitulo">Gamificação da Reciclagem</p>
        <p class="login-slogan">Recicle. Ganhe. Transforme.</p>
      </div>

      <svg class="folha-esquerda" width="140" height="190" viewBox="0 0 140 190" fill="none">
        <path d="M10 190C18 125 45 75 95 35" stroke="#75B9AA" stroke-width="6" stroke-linecap="round" />
        <path d="M46 88C25 84 14 102 18 122C38 118 48 104 46 88Z" fill="#75B9AA" />
        <path d="M32 128C10 126 2 145 8 164C26 158 35 144 32 128Z" fill="#75B9AA" />
        <path d="M22 166C4 166 -2 180 4 190H24C25 181 24 173 22 166Z" fill="#75B9AA" />
        <path d="M26 168C44 164 60 172 64 188C46 190 32 182 26 168Z" fill="#75B9AA" />
      </svg>

      <svg class="folha-direita" width="140" height="200" viewBox="0 0 140 200" fill="none">
        <path d="M130 200C122 130 92 72 36 30" stroke="#368B99" stroke-width="6" stroke-linecap="round" />
        <path d="M88 86C110 82 124 100 120 122C98 118 86 102 88 86Z" fill="#368B99" />
        <path d="M104 128C126 126 136 144 130 164C110 158 100 144 104 128Z" fill="#368B99" />
        <path d="M102 132C78 122 52 126 42 144C64 154 88 148 102 132Z" fill="#368B99" />
        <path d="M114 168C90 162 66 168 58 186C80 192 102 184 114 168Z" fill="#368B99" />
        <path d="M120 172C134 170 140 182 136 200H116C116 189 118 180 120 172Z" fill="#368B99" />
      </svg>
    </div>

    <div class="login-direita">
      <div class="login-formulario">
        <h2>Bem-vinda de volta</h2>
        <p class="login-descricao">Entre para acompanhar seu impacto.</p>

        <div v-if="sucesso" class="alerta alerta-sucesso">{{ sucesso }}</div>
        <div v-if="erro" class="alerta alerta-erro">{{ erro }}</div>

        <form @submit.prevent="fazerLogin">
          <div class="campo-formulario">
            <label for="login-email">E-mail</label>
            <input id="login-email" v-model="email" type="email" required />
          </div>

          <div class="campo-formulario">
            <label for="login-senha">Senha</label>
            <div class="campo-senha">
              <input
                id="login-senha"
                v-model="senha"
                :type="mostrarSenha ? 'text' : 'password'"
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

          <button type="submit" class="botao-principal botao-arredondado">
            Entrar
          </button>
        </form>

        <div class="login-links">
          <button type="button" class="link-criar-conta" @click="mostrarCadastro = true">
            Criar Conta
          </button>
          <button type="button" class="link-esqueci-senha" @click="mostrarEsqueciSenha = true">
            Esqueci minha senha
          </button>
        </div>
      </div>

      <footer class="login-rodape">The Recycling Flow • Plataforma web</footer>
    </div>

    <CadastroModal
      :aberto="mostrarCadastro"
      @fechar="mostrarCadastro = false"
      @cadastrado="aoCadastrar"
    />

    <EsqueciSenhaModal
      :aberto="mostrarEsqueciSenha"
      @fechar="mostrarEsqueciSenha = false"
      @redefinida="aoRedefinirSenha"
    />
  </div>
</template>