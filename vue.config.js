const { defineConfig } = require('@vue/cli-service')

/**
 * 开发代理：/api → 本机 NeteaseCloudMusicAPI Enhanced（默认 3000）
 * 前端请求 /api/banner 会转发到 http://localhost:3000/banner
 */
module.exports = defineConfig({
  transpileDependencies: true,
  devServer: {
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        pathRewrite: { '^/api': '' }
      }
    }
  }
})
