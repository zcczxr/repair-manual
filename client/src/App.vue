<template>
  <div id="app-shell">
    <nav class="tab-bar">
      <router-link to="/" class="tab-item" active-class="active">
        <span class="tab-icon">🏠</span><span class="tab-label">首页</span>
      </router-link>
      <router-link to="/manual-list" class="tab-item" active-class="active">
        <span class="tab-icon">📘</span><span class="tab-label">维修手册</span>
      </router-link>
      <router-link to="/favorites" class="tab-item" active-class="active">
        <span class="tab-icon">★</span><span class="tab-label">收藏</span>
      </router-link>
      <router-link to="/profile" class="tab-item" active-class="active">
        <span class="tab-icon">👤</span><span class="tab-label">我的</span>
      </router-link>
    </nav>
    <main class="page-content">
      <router-view />
    </main>
  </div>
</template>

<style>
#app-shell { min-height: 100vh; display: flex; flex-direction: column; }
.page-content { flex: 1; padding-bottom: 60px; }
.tab-bar {
  position: fixed; bottom: 0; left: 0; right: 0; z-index: 100;
  display: flex; background: #fff; border-top: 1px solid #eee;
  padding: 6px 0; padding-bottom: env(safe-area-inset-bottom, 6px);
}
.tab-item {
  flex: 1; display: flex; flex-direction: column; align-items: center;
  text-decoration: none; color: #999; font-size: 11px; gap: 2px;
}
.tab-item.active { color: #1a6bff; }
.tab-icon { font-size: 22px; }
.tab-label { font-size: 11px; }
</style>
