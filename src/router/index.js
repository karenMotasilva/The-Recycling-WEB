import{ createRouter ,createWebHistory} from 'vue-router'

// Importação usuário
import login from '../views/login.vue'
import telaInicial from '../views/telaInicial.vue'
import perfil from '../views/perfil.vue'
import recompensas from '../views/recompensas.vue'
import ranking from '../views/ranking.vue'
import relatorioESG from '../views/relatorioESG.vue'

// Importação administrador
import DashboardADM from '../administrador/viewsADM/dashboardADM.vue'
import MoradoresADM from '../administrador/viewsADM/moradores.vue'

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
}
]

const roteador = createRouter({
    history: createWebHistory(),
    routes: rotas
})
export default roteador