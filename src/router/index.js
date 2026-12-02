import{ createRouter ,createWebHistory} from 'vue-router'

import login from '../views/login.vue'
import telaInicial from '../views/telaInicial.vue'
import perfil from '../views/perfil.vue'
import recompensas from '../views/recompensas.vue'
import ranking from '../views/ranking.vue'
import relatorioEsg from '../views/relatorioESG.vue'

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
    component: relatorioEsg
}
]

const roteador = createRouter({
    history: createWebHistory(),
    routes: rotas
})
export default roteador