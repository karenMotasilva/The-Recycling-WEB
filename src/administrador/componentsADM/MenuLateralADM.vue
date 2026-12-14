<template>
  <aside class="adm-menu-lateral">

    <!-- Logo -->
    <div class="adm-logo">
      <h2>The Recycling</h2>
      <p>ADMINISTRAÇÃO</p>
    </div>

    <!-- Perfil -->
    <div class="adm-perfil">
      <div class="adm-avatar">A</div>

      <div>
        <strong>Administrador</strong>
        <span>Painel de gestão</span>
      </div>
    </div>

    <!-- Navegação -->
    <nav class="adm-navegacao">

      <router-link to="/administrador">
        <span class="adm-icone">▦</span>
        <span>Dashboard</span>
      </router-link>

      <router-link to="/administrador/moradores">
        <span class="adm-icone">♙</span>
        <span>Moradores</span>
      </router-link>

      <router-link to="/administrador/reciclagem">
        <span class="adm-icone">♻</span>
        <span>Reciclagem</span>
      </router-link>

      <router-link to="/administrador/recompensas">
        <span class="adm-icone">♧</span>
        <span>Recompensas</span>
      </router-link>

      <router-link to="/administrador/relatorios">
        <span class="adm-icone">▤</span>
        <span>Relatórios</span>
      </router-link>

      <router-link to="/administrador/configuracoes">
        <span class="adm-icone">⚙</span>
        <span>Configurações</span>
      </router-link>

    </nav>

    <!-- Sair -->
    <div class="adm-menu-rodape">
      <router-link to="/login">
        <span class="adm-icone">↪</span>
        <span>Sair</span>
      </router-link>
    </div>

  </aside>
</template>