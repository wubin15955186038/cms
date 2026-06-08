<template>
  <div>
    <datagrid ref="datagrid" pagination="true" size="20" @pagination="onPagination" @select="onSelect">
      <th>
        <td key="key0" subkey="key4" width="30%" align="center">名称 / 代码</td>
        <td key="key1" width="40%" align="center">收盘价</td>
        <td key="key2" width="30%" align="right" padding="0 10px 0 0">成交价</td>
        <td key="key3" width="40%" align="center">溢价率</td>
      </th>
    </datagrid>  
  </div>  
</template>

<style lang='postcss' scoped> 
   
</style>

<script>
import datagrid from '../../components/datagrid/datagrid.vue';
import { fill, sleep } from '../../helpers/utils';

export default {
  components: {
    datagrid
  },
  methods: {
    goWidget() {
      this.$router.push('/example/widget');
    },
    async onPagination(pagination) {
  
      await sleep(1000);

      const data = fill([], { 
        key0: 'val0', 
        key1: 'val1val1val1val1val1val1val1val1val1', 
        key2: 'val2', 
        key3: 'val3',
        key4: 'val4'
      }, 0, pagination.size);

      this.$refs.datagrid.appendData(data);

      pagination.continue();
    },
    onSelect({ key0 }) {
      alert(key0);
    }
  },
  mounted() {
    $(this.$el).height(document.body.clientHeight);
    
    //alert(document.body.clientHeight)

    /*
    const data = fill([], { key0: 'val0', key1: 'val1', key2: 'val2', key3: 'val3' }, 0, 20);

    this.$refs.datagrid.setData(data);
    */
  }
};
</script>
