

<template>
  <div class="pagina">
    <h1 class="titulo-pagina">Perfil</h1>
    <p class="subtitulo-pagina">Gerencie suas informações da conta.</p>

    <div v-if="mensagem" class="alerta-perfil">
      <i class="bi bi-check-circle-fill"></i>
      {{ mensagem }}
    </div>
<!--Div da foto do perfil  -->

    <div class="perfil-grade">
   
      <section class="perfil-cartao perfil-centro">
        <button
          type="button"
          class="perfil-foto foto-botao"
          title="Alterar foto de perfil"
          @click="abrirGaleria"
        >
          <img v-if="usuario.foto" :src="usuario.foto" alt="Foto de perfil" />
          <span v-else>{{ iniciais }}</span>
          <span class="foto-camera"><i class="bi bi-camera-fill"></i></span>
        </button>
 
        <input
          ref="inputFoto"
          type="file"
          accept="image/*"
          class="input-oculto"
          @change="selecionarFoto"
        />

        <h2>{{ usuario.nome }}</h2>
        <span class="badge-condominio">{{ usuario.nomeCondominio }}</span>

        <div class="perfil-dados dados-lista">
          <div class="perfil-dado">
            <span>Perfil</span>
            <strong>{{ usuario.tipoUsuario }}</strong>
          </div>
          <div class="perfil-dado">
            <span>E-mail</span>
            <strong>{{ usuario.email }}</strong>
          </div>
        </div>
      </section>


      <section class="perfil-cartao">
        <h3 class="cartao-titulo">Minha conta</h3>

        <div class="pontos-box">
          <i class="bi bi-award"></i>
          <div>
            <span>Saldo disponível</span>
            <strong>{{ pontosFormatados }} pts</strong>
          </div>
        </div>
<!--funçao do botaão de editar-->

        <button type="button" class="acao-item" @click="abrirEdicao">
          <i class="bi bi-pencil-square"></i>
          <span>Editar dados</span>
          <i class="bi bi-chevron-right seta"></i>
        </button>

<!--função do botão de sair -->

        <button type="button" class="acao-item acao-sair" @click="sair">
          <i class="bi bi-box-arrow-right"></i>
          <span>Sair da conta</span>
          <i class="bi bi-chevron-right seta"></i>
        </button>
      </section>
    </div>

 <!--Ela vai sempre cobrir a tela inteira por cima de tudo na parte de editar o perfil -->

    <Teleport to="body">
      <div v-if="editando" class="modal-fundo" @click.self="editando = false">
        <div class="modal-cartao" role="dialog" aria-modal="true">
          <div class="modal-cabecalho">
            <h3>Editar dados</h3>
            <button type="button" class="modal-fechar" @click="editando = false">&times;</button>
          </div>

          <form class="modal-form" @submit.prevent="salvarDados">
            <div class="campo-formulario">
              <label for="perfil-nome">Nome completo</label>
              <input id="perfil-nome" v-model="form.nome" type="text" required />
            </div>

            <div class="campo-formulario">
              <label for="perfil-email">E-mail</label>
              <input id="perfil-email" v-model="form.email" type="email" required />
            </div>

            <div class="campo-formulario">
              <label for="perfil-condominio">Condomínio</label>
             <select id="perfil-condominio" v-model="form.condominioSelecionado" required>
               <option v-for="cond in condominios" :key="cond.cnpj || cond.nome" :value="cond.nome">
    {{ cond.nome }}
  </option>

  <option value="__novo__">
    + Cadastrar outro condomínio
  </option>
</select>
            </div>

            <div v-if="form.condominioSelecionado === '__novo__'" class="campo-formulario">
              <label for="perfil-novo-cond">Nome do novo condomínio</label>
              <input
                id="perfil-novo-cond"
                v-model="form.novoCondominio"
                type="text"
                placeholder="Ex: Condomínio Parque Verde"
                required
              />
            </div>

            <div class="modal-acoes">
              <button type="button" class="botao-secundario" @click="editando = false">
                Cancelar
              </button>
              <button type="submit" class="botao-principal btn-salvar">Salvar</button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>
  </div>
</template>


<script>
import { useRouter } from 'vue-router'

export default {
  name: 'Perfil',

  data() {
    return {
      router: null,

      condominios: [
        { nome: 'Condomínio Jardim das Flores' },
        { nome: 'Condomínio Parque Verde' },
        { nome: 'Condomínio Vista Bela' },
        { nome: 'Condomínio Solar das Palmeiras' }
      ],

      usuario: {
        nome: 'Usuário',
        email: 'usuario@email.com',
        tipoUsuario: 'Morador',
        nomeCondominio: 'Condomínio Jardim das Flores',
        pontos: '',
        foto: ''
      },

      editando: false,
      mensagem: '',
      inputFoto: null,

      form: {
        nome: '',
        email: '',
        condominioSelecionado: '',
        novoCondominio: ''
      }
    }
  },

  computed: {
    iniciais() {
      return this.usuario.nome
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(parte => parte[0]?.toUpperCase() || '')
        .join('')
    },

    pontosFormatados() {
      return new Intl.NumberFormat('pt-BR')
        .format(this.usuario.pontos)
    }
  },

  methods: {
    mostrarMensagem(texto) {
      this.mensagem = texto

      setTimeout(() => {
        this.mensagem = ''
      }, 3000)
    },

    salvarNoStorage() {
      localStorage.setItem(
        'usuarioLogado',
        JSON.stringify({
          nome: this.usuario.nome,
          email: this.usuario.email,
          tipoUsuario: this.usuario.tipoUsuario,
          nomeCondominio: this.usuario.nomeCondominio,
          foto: this.usuario.foto
        })
      )

      window.dispatchEvent(
        new Event('usuario-atualizado')
      )
    },

    carregarDados() {
      const listaSalva = localStorage.getItem(
        'condominiosCadastrados'
      )

      if (listaSalva) {
        const salvos = JSON.parse(listaSalva)

        this.condominios = [
          ...new Map(
            [
              ...this.condominios,
              ...salvos.map(item =>
                typeof item === 'string'
                  ? { nome: item }
                  : item
              )
            ].map(item => [item.nome, item])
          ).values()
        ]
      }

      const dados = localStorage.getItem('usuarioLogado')

      if (!dados) return

      const parsed = JSON.parse(dados)

      this.usuario.nome = parsed.nome || this.usuario.nome
      this.usuario.email = parsed.email || this.usuario.email
      this.usuario.tipoUsuario = parsed.tipoUsuario || this.usuario.tipoUsuario
      this.usuario.nomeCondominio = parsed.nomeCondominio || this.usuario.nomeCondominio
      this.usuario.foto = parsed.foto || ''

      if (
        this.usuario.nomeCondominio &&
        !this.condominios.some(
          cond => cond.nome === this.usuario.nomeCondominio
        )
      ) {
        this.condominios.push({
          nome: this.usuario.nomeCondominio
        })
      }
    },

    abrirGaleria() {
      this.$refs.inputFoto?.click()
    },

    selecionarFoto(evento) {
      const arquivo = evento.target.files?.[0]

      if (!arquivo) return

      if (!arquivo.type.startsWith('image/')) {
        this.mostrarMensagem('Selecione uma imagem válida da galeria.')
        evento.target.value = ''
        return
      }

      if (arquivo.size > 2 * 1024 * 1024) {
        this.mostrarMensagem('A imagem deve ter no máximo 2 MB.')
        evento.target.value = ''
        return
      }

      const leitor = new FileReader()

      leitor.onload = () => {
        this.usuario.foto = String(leitor.result || '')

        try {
          this.salvarNoStorage()
          this.mostrarMensagem('Foto de perfil atualizada.')
        } catch {
          this.mostrarMensagem(
            'Não foi possível salvar a foto (imagem muito grande).'
          )
        }

        evento.target.value = ''
      }

      leitor.readAsDataURL(arquivo)
    },

    abrirEdicao() {
      this.form.nome = this.usuario.nome
      this.form.email = this.usuario.email
      this.form.condominioSelecionado = this.usuario.nomeCondominio
      this.form.novoCondominio = ''

      this.editando = true
    },

    salvarDados() {
      let condominioFinal = this.form.condominioSelecionado

      if (condominioFinal === '__novo__') {
        const novo = this.form.novoCondominio.trim()

        if (!novo) return

        condominioFinal = novo

        if (
          !this.condominios.some(
            cond => cond.nome.toLowerCase() === novo.toLowerCase()
          )
        ) {
          this.condominios.push({
            nome: novo
          })

          localStorage.setItem(
            'condominiosCadastrados',
            JSON.stringify(this.condominios)
          )
        }
      }

      this.usuario.nome = this.form.nome.trim()
      this.usuario.email = this.form.email.trim().toLowerCase()
      this.usuario.nomeCondominio = condominioFinal

      this.salvarNoStorage()

      this.editando = false

      this.mostrarMensagem('Dados atualizados com sucesso.')
    },

    sair() {
      localStorage.removeItem('usuarioLogado')

      window.dispatchEvent(
        new Event('usuario-atualizado')
      )

      this.router.push('/login')
    }
  },

  mounted() {
    this.router = useRouter()

    this.carregarDados()
  }
}
</script>

<style scoped>
.alerta-perfil {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  margin-bottom: 20px;
  border-radius: var(--raio-botao);
  background-color: var(--verde-menta);
  color: var(--azul-profundo);
  font-size: 14px;
  font-weight: bold;
}

.perfil-centro {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.foto-botao {
  position: relative;
  border: none;
  padding: 0;
  overflow: visible;
}

.foto-botao img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
}

.foto-camera {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background-color: var(--verde-azulado);
  color: var(--branco);
  border: 2px solid var(--branco);
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.input-oculto {
  display: none;
}

.badge-condominio {
  margin-top: 8px;
  padding: 4px 12px;
  border-radius: 999px;
  background-color: var(--verde-menta);
  color: var(--azul-profundo);
  font-size: 12px;
  font-weight: bold;
}

.dados-lista {
  width: 100%;
  margin-top: 22px;
  padding-top: 18px;
  border-top: 1px solid var(--borda);
  text-align: left;
}

.btn-foto {
  width: 100%;
  margin-top: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.pontos-box {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px;
  margin-bottom: 16px;
  border-radius: var(--raio-botao);
  background-color: var(--azul-profundo);
  color: var(--branco);
}

.pontos-box i {
  font-size: 28px;
  color: var(--verde-menta);
}

.pontos-box span {
  display: block;
  font-size: 12px;
  opacity: 0.85;
}

.pontos-box strong {
  font-size: 22px;
}

.acao-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  margin-bottom: 10px;
  border: 1px solid var(--borda);
  border-radius: var(--raio-botao);
  background-color: var(--branco);
  color: var(--texto-principal);
  font-weight: bold;
  transition: 0.2s;
}

.acao-item i:first-child {
  font-size: 18px;
  color: var(--verde-azulado);
}

.acao-item .seta {
  margin-left: auto;
  color: var(--texto-secundario);
}

.acao-item:hover {
  border-color: var(--verde-azulado);
  background-color: var(--fundo-claro);
}

.acao-sair i:first-child,
.acao-sair:hover {
  color: #b42318;
  border-color: #f5c2c7;
  background-color: #fde8e8;
}

/* Modal */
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
  max-width: 420px;
  background-color: var(--branco);
  border-radius: var(--raio-cartao);
  padding: 24px;
  box-shadow: var(--sombra);
}

.modal-cabecalho {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 18px;
}

.modal-fechar {
  background: none;
  border: none;
  font-size: 26px;
  color: var(--texto-secundario);
}

.modal-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.modal-acoes {
  display: flex;
  gap: 10px;
  margin-top: 8px;
}

.modal-acoes button {
  flex: 1;
}

.btn-salvar {
  padding: 12px 20px;
}
</style>