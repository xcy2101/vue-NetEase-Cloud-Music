<template>
  <div class="main-layout">
    <div class="main-layout__upper">
      <AppSidebar />
      <section class="main-layout__main">
        <AppHeader />
        <div class="main-layout__view">
          <router-view v-slot="{ Component }">
            <transition name="fade" mode="out-in">
              <component :is="Component" />
            </transition>
          </router-view>
        </div>
      </section>
    </div>
    <AppPlayerBar />
  </div>
</template>

<script setup>
import AppSidebar from '@/components/layout/AppSidebar.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import AppPlayerBar from '@/components/layout/AppPlayerBar.vue'
</script>

<style scoped>
.main-layout {
  display: flex;
  flex-direction: column;
  height: 100vh;
  min-height: 0;
}

.main-layout__upper {
  flex: 1;
  display: flex;
  min-height: 0;
}

.main-layout__main {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  background: var(--wyy-main-bg);
}

.main-layout__view {
  flex: 1;
  min-height: 0;
  overflow: auto;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
