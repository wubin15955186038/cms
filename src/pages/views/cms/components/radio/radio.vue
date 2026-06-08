<template>
  <div>
    <el-radio v-for="option in data.options" v-model="data.value" :label="option.value" >{{ option.label }}</el-radio>
  </div>  
</template>

<style lang='postcss' scoped> 

</style>

<script>
export default {
  props: [ 'data' ],
  methods: {
    onChange(select) {
      console.dir(select);
    }
  }
};
</script>
