<template>
  <aside class="menu-lateral">
    <div class="logo">
      <h2>The Recycling</h2>
      <p>PLATAFORMA DE RECICLAGEM</p>
    </div>

    <nav class="navegacao">
      <RouterLink to="/inicio">
        <i class="bi bi-house"></i>
        Tela Inicial
      </RouterLink>

      <RouterLink to="/recompensas">
        <i class="bi bi-gift"></i>
        Recompensas
      </RouterLink>

      <RouterLink to="/ranking">
        <i class="bi bi-trophy"></i>
        Ranking
      </RouterLink>

      <RouterLink to="/relatorio-esg">
        <i class="bi bi-leaf"></i>
        Relatório ESG
      </RouterLink>

      <RouterLink to="/perfil">
        <i class="bi bi-person"></i>
        Perfil
      </RouterLink>
    </nav>

    <div class="menu-rodape">
      <RouterLink to="/login">
        <i class="bi bi-box-arrow-right"></i>
        Sair
      </RouterLink>
    </div>
  </aside>
</template>