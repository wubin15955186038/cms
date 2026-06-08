<template>
  <div class="datagrid">
    <div class="fixed" :style="{ width: headers[0].width }">
      <table width="100%" border="0" cellspacing="0" cellpadding="0">
        <thead>
          <tr>
            <th :style="{ textAlign: headers[0].align }">
              {{ headers[0].title }}
            </th>
          </tr>
        </thead>  
        <tbody>
          <tr class="ui-border-t" v-for="item in data" @tap="onSelect(item)">
            <td :style="{ textAlign: headers[0].align }">
              <div v-if="headers[0].subkey" class="combine">
                <p class="value">{{ item[headers[0].key] }}</p>
                <p class="sub-value">{{ item[headers[0].subkey] }}</p>
              </div>
              <span v-else>{{ item[headers[0].key] }}</span>
            </td>
          </tr>  
        </tbody>  
      </table>  
    </div>  
    <div class="portable" :style="{ marginLeft: headers[0].width }">
      <table :style="{ width: width + 'px' }" border="0" cellspacing="0" cellpadding="0">
        <thead>
          <tr>
            <th v-for="header, i in headers" 
              :style="{
                width: header.width, 
                textAlign: header.align,
                padding: header.padding || '0'
              }" 
              v-if="i != 0">
              {{ header.title }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr class="ui-border-t" v-for="item in data" @tap="onSelect(item)">
            <td v-for="header, i in headers" 
              :style="{ 
                width: header.width, 
                textAlign: header.align,
                padding: header.padding || '0'
              }"  
              v-if="i != 0">
              {{ item && header.key && item[header.key] || '' }}
            </td>
          </tr>  
        </tbody>  
      </table>  
    </div>  
    <pagination class="ui-border-t" v-if="pagination !== void 0 && pagination !== 'false'" @pagination="onPagination"></pagination>
  </div>  
</template>

<style lang='postcss' scoped>
  .datagrid {
    width: 100%;
    overflow-x: hidden;

    .fixed {
      float: left;
    }

    .portable {
      overflow-x: auto;
      background-color: rgba(0, 0, 0, 0);
    }

    table {
      table-layout: fixed;

      td {
        overflow:hidden;
        text-overflow:ellipsis;
        white-space:nowrap
      }
    }

    thead {
      > tr {
        height: 50px;
        line-height: 50px;
        color: rgba(130,140,162,1);
        font-size: 12px;
      }
    }

    tbody {
      > tr {
        height: 60px;
        line-height: 60px;
        color: #121C32;
        font-size: 16px;
      }
    }

    .combine {
      .value {
        line-height: 16px;
      }

      .sub-value {
        margin-top: 4px;
        font-size: 13px;
        line-height: 13px;
        color: #5D667A;
      }
    }

    .row {
      position: relative;
      .line {
        position: absolute;
        left: -1000px;
        top: 0;
        width: 50px;
        height: 50px;
        z-index: 999;
        background-color: red;
      }
    }
  }
</style>

<script>
import Vue from 'vue';
import { getData } from '../../helpers/utils';
import pagination from '../pagination/pagination.vue';

export default {
  components: {
    pagination
  },
  props: [ 
    'pagination',
    'size'
  ],
  data() {
    return {
      page: 0,
      data: []
    };
  },
  computed: {
    headers() {
      return this.$slots.default[0].children.reduce((headers, header) => {
        const { tag, data = {}, children } = header;
        if (tag != 'td') {
          return headers;
        }

        headers.push({
          title: getData(children, '[0].text'),
          key: getData(data, 'key'),
          ...(getData(data, 'attrs') || {})
        });

        return headers;
      }, []);
    },
    width() {
      const headers = this.headers;
      const width = $(document).width();
      const total = (headers || []).reduce((total, { width = '0%' }) => {
        total += width.replace('%', '') - 0;
        return total;
      }, 0);
      const portable = (headers || []).slice(1).reduce((portable, { width = '0%' }) => {
        portable += width.replace('%', '') - 0;
        return portable;
      }, 0);

      return (total - headers[0].width.replace('%', '')) / portable * width;
    }
  },
  methods: {
    setData(data) {
      Vue.set(this, 'data', data);
    },
    appendData(data) {
      this.data.push(...data);
    },
    clearData() {
      Vue.set(this, 'data', []);
    },
    onPagination(pagination) {
      this.$emit('pagination', {
        page: this.page ++,
        size: this.size,
        ...pagination
      });
    },
    onSelect(item) {
      this.$emit('select', item);
    }
  },
  mounted() {

  }
};
</script>
