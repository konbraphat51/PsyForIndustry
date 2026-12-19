<script setup lang="ts">
import { TOOL_NAME } from './Config';
</script>

<template>
  <div class="notice" role="note">
    <strong>プロトタイプ</strong>：これはデモです。会場の集計はすべて<strong>シミュレーション</strong>です。
  </div>
  <header class="topbar">
    <RouterLink to="/" class="brand">{{ TOOL_NAME }}</RouterLink>
    <nav aria-label="ステージ">
      <RouterLink to="/stage1">1 予想</RouterLink>
      <RouterLink to="/stage2">2 体験</RouterLink>
      <RouterLink to="/stage3">3 メモ</RouterLink>
      <RouterLink to="/summary">まとめ</RouterLink>
    </nav>
  </header>
  <main class="container">
    <RouterView />
  </main>
</template>
