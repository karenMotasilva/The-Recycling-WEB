import { createApp } from "vue";
import './style.css'
import App from './App.vue'
import roteador from "./router";

import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap-icons/font/bootstrap-icons.css'

import '@fortawesome/fontawesome-free/css/all.min.css'

createApp(App)
.use(roteador)
.mount('#app')