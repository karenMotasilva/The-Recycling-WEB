<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import CadastroModal from '../components/CadastroModal.vue'

const router = useRouter()

const email = ref('')
const senha = ref('')
const mostrarSenha = ref(false)
const erro = ref('')
const sucesso = ref('')
const mostrarCadastro = ref(false)

function aoCadastrar(usuario) {
  const usuarios = JSON.parse(
    localStorage.getItem('usuariosCadastrados') || '[]'
  )

  usuarios.push(usuario)

  localStorage.setItem(
    'usuariosCadastrados',
    JSON.stringify(usuarios)
  )

  mostrarCadastro.value = false
  email.value = usuario.email
  senha.value = ''

  sucesso.value = `Conta criada para ${usuario.nome}! Agora faça login.`
}
function fazerLogin() {
  erro.value = ''
  sucesso.value = ''

  if (!email.value || !senha.value) {
    erro.value = 'Preencha e-mail e senha.'
    return
  }

  const usuarios = JSON.parse(
    localStorage.getItem('usuariosCadastrados') || '[]'
  )

  const usuario = usuarios.find(item =>
    item.email === email.value.trim().toLowerCase() &&
    item.senha === senha.value
  )

  if (!usuario) {
    erro.value = 'E-mail ou senha inválidos.'
    return
  }
  localStorage.setItem(
    'usuarioLogado',
    JSON.stringify({
      nome: usuario.nome,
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
        <!-- Ajuste o nome/extensão do arquivo conforme salvou em src/assets/ -->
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

        <!-- <h1>The Recycling Flow</h1> -->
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

        <button type="button" class="link-criar-conta" @click="mostrarCadastro = true">
          Criar Conta
        </button>
      </div>

      <footer class="login-rodape">The Recycling Flow • Plataforma web</footer>
    </div>

    <CadastroModal
      :aberto="mostrarCadastro"
      @fechar="mostrarCadastro = false"
      @cadastrado="aoCadastrar"
    />
  </div>
</template>

<style scoped>
.login-lateral {
  position: relative;
  overflow: hidden;
  background-color: #dff1f0;
  color: var(--texto-principal);
  
}

.login-marca {
  max-width: 400px;
  text-align: center;
  z-index:1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5;
 
}
/* Criei o estilo logo */
.logo-nome{
  width: 250px;
  height: auto;
  object-fit: contain;
  display: block;
  margin:-85px auto;

}
.logo-marca{
  width: 250px;
  height: auto;
  object-fit: contain;
  display:block;
  margin: 0 auto;

}



.login-lateral h1 {
  color: var(--verde-azulado);
  font-size: 34px;
  margin-bottom: 8px;
}

.login-subtitulo {
  color: var(--texto-principal);
  font-size: 18px;
  margin-bottom: 14px;
}

.login-slogan {
  color: var(--texto-secundario);
  font-size: 15px;
}

.folha-esquerda,
.folha-direita {
  position: absolute;
  bottom: 0;
  pointer-events: none;
}

.folha-esquerda {
  left: 0;
}

.folha-direita {
  right: 0;
}

.login-direita {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: center;
  padding: 30px 24px;
}

.login-formulario {
  width: 100%;
  max-width: 390px;
  padding: 0;
}

.login-descricao {
  font-size: 14px;
  margin-bottom: 24px;
}

.campo-senha {
  position: relative;
}

.campo-senha input {
  padding-right: 44px;
}

.botao-olho {
  position: absolute;
  top: 50%;
  right: 14px;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: var(--texto-secundario);
  font-size: 18px;
}

.botao-arredondado {
  border-radius: 999px;
  padding: 14px 22px;
}

.link-criar-conta {
  background: none;
  border: none;
  color: var(--verde-azulado);
  font-size: 14px;
  font-weight: bold;
  margin: 18px auto 0;
  display: block;
}

.link-criar-conta:hover {
  color: var(--azul-profundo);
}

.alerta {
  padding: 10px 14px;
  border-radius: var(--raio-botao);
  font-size: 13px;
  margin-bottom: 16px;
}

.alerta-sucesso {
  background-color: var(--verde-menta);
  color: var(--azul-profundo);
}

.alerta-erro {
  background-color: #fde8e8;
  color: #b42318;
}

.login-rodape {
  font-size: 11px;
  color: var(--texto-secundario);
}
</style>