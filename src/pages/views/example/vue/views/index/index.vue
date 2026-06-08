<template>
  <div>
    <button class="ui-btn-lg" @tap="goWidget">Widget</button>
    <button class="ui-btn-lg" @tap="goDataGrid">DataGrid</button>
    <button class="ui-btn-lg" @tap="goTap">Tap</button>
    <button class="ui-btn-lg" @tap="goSSR">SSR</button>
  </div>  
</template>

<style lang='postcss' scoped> 
   
</style>

<script>
import config from '../../config';

export default {
  methods: {
    goWidget() {
      this.$router.push(`/${config.project}/widget`);
    },
    goDataGrid() {
      this.$router.push(`/${config.project}/datagrid`);
    },
    goTap() {
      this.$router.push(`/${config.project}/tap`);
    },
    goSSR() {
      this.$router.push(`/${config.project}/ssr?city=${encodeURIComponent('上海')}`);
    }
  }
};
</script>
