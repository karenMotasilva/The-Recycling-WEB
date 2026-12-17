import{ createRouter ,createWebHistory} from 'vue-router'

// Importação usuário
import login from '../views/login.vue'
import telaInicial from '../views/telaInicial.vue'
import perfil from '../views/perfil.vue'
import recompensas from '../views/recompensas.vue'
import ranking from '../views/ranking.vue'
import relatorioESG from '../views/relatorioESG.vue'

// Importação administrador
import DashboardADM from '../administrador/viewsADM/DashboardAdm/dashboardADM.vue'
import MoradoresADM from '../administrador/viewsADM/MoradoresAdm/moradores.vue'
import RelatorioADM from '../administrador/viewsADM/RelatorioAdm/relatorios.vue'
import RecompensasADM from '../administrador/viewsADM/RecompensasAdm/recompensasADM.vue'
import ConfiguracoesAdm from '../administrador/viewsADM/ConfiguracoesAdm/configurações.vue'

const rotas =[{
    path: '/',
    redirect: '/login'
},
{
    path: '/login',
    component: login
},
{
    path: '/inicio',
    component: telaInicial
},
{
    path: '/perfil',
    component: perfil
},
{
    path: '/recompensas',
    component: recompensas
},
{
    path: '/ranking',
    component: ranking
},
{
    path: '/relatorioESG',
    component: relatorioESG
},
// rotas do adm
{
    path: '/administrador',
 
    component: DashboardADM
},
{
    path: '/administrador/moradores',
    component: MoradoresADM
},
{
     path: '/administrador/relatorios',
    component: RelatorioADM

},
{
     path: '/administrador/recompensas',
    component: RecompensasADM

},
{
     path: '/administrador/configuracao',
    component: ConfiguracoesAdm

}
   
]

const roteador = createRouter({
    history: createWebHistory(),
    routes: rotas
})
export default roteador