<template>
  <router-view />
</template>

<script setup>
import { onMounted } from 'vue'
import { useStore } from 'vuex'

const store = useStore()
onMounted(() => {
  store.dispatch('initAuth')
})
</script>

<style>
/* 全局样式见 @/styles/global.css */
</style>
