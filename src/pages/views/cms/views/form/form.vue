<template>
  <div>
    <x-datagrid 
      :data="data"
      :layout="layout"
      :options="options"
      :search="search"
      @onCreate="onCreate"
      @onUpdate="onUpdate"
      @onRemove="onRemove"
      @onSort="onSort"
      @onChange="onChange"
      @onPagination="onPagination"
      @onSearch="onSearch"
      @onSearchPropChange="onSearchPropChange"
      @onImport="onImport"
      @onExport="onExport"
      @onAction="onAction"
    >
      <x-datagrid-column v-for="field in fields"
        :label="field.label + ' [' + field.prop + ']'"
        :min-width="field.datagrid.width"
        :prop="field.prop"
        :key="$route.query.form + '_' + field.prop">
        <template slot-scope="scope" >
          <a v-if="field.datagrid.type == 'link'" 
            href="javascript: void 0" 
            @click.stop.prevent="onLink(scope.row, field.datagrid)">
            {{ scope.row[field.prop] }}
          </a>
          <el-button v-else-if="field.datagrid.type == 'button'" 
            v-for="button in field.datagrid.value" 
            @click.stop.prevent="onLink(scope.row, button.link)"
            size="mini" >
            {{ button.label }}
          </el-button>
          <span v-else-if="field.input.type == 'select' || field.input.type == 'radio' || field.input.type == 'checkbox'">
            {{ scope.row[field.prop] | label(field.input.options) }}
          </span>
          <a v-else-if="field.input.type =='upload' || field.datagrid.type =='upload'" v-for="item in scope.row[field.prop]"
            target="_blank"
            :href="field.input.secure != 0 ? `/download?id=${item.id}` : `/download${item.path}`">
            {{ item.name }} <br>
          </a>
          <span v-else-if="field.input.type =='date'">
            {{ scope.row[field.prop] | datetime(field.input.subtype) }}
          </span>
          <span v-else>{{ scope.row[field.prop] }}</span>
        </template>   
        <!--
        <span>{{ scope.row[field.prop] }}</span>
        
        <template slot-scope="scope" >
          <a v-if="field.link" 
            href="javascript: void 0" 
            @click.stop.prevent="onLink(scope.row, field.link)">
            {{ scope.row[field.prop] }}
          </a>
          <el-button v-else-if="field.buttons" 
            v-for="button in field.buttons" 
            @click.stop.prevent="onLink(scope.row, button.link)"
            size="mini" >
            {{ button.label }}
          </el-button>
          <a v-else-if="field.type =='upload'" v-for="item in scope.row[field.prop]"
            target="_blank"
            :href="item.url">
            {{ item.name }}
          </a>
          <span v-else>{{ scope.row[field.prop] }}</span>
          
        </template>
        -->
      </x-datagrid-column>
    </x-datagrid>
    <x-form 
      class="emport"
      v-if="emport.visible"
      operation="create"
      :data="emport.data"
      @onSubmit="onImportSubmit" 
      @onCancel="onImportCancel" 
    ></x-form>
  </div>  
</template>

<style lang='postcss' scoped> 
  .emport {
    position: absolute;
    padding: 30px;
    z-index: 100;
    width: 800px;
    margin-left: -400px;
    left: 50%;
    top: 200px;
    background-color: #fff;
  }
</style>

<script>
import axios from 'axios';
import Vue from 'vue';
import http from '../../../../../helpers/http';
import { getData, isArray, isEmpty, isEmptyObject, getFormatDate } from '../../helpers/utils';
import config from '../../../../../../config';

export default {
  data() {
    return {
      layout: '',
      options: {},
      data: {
        rows: [],
        pagination: {
          page: 0,
          size: 20
        },
      },
      fields: [],
      search: [],
      alias: [],
      emport: {
        visible: false,
        data: [
          {
            prop: 'files',
            type: 'Array',
            label: '上传文件',
            input: {
              type: 'upload',
              secure: 100
            }
          }
        ]
      }
    };
  },
  filters: {
    label(value, options = []) {
      const maps = options.reduce((maps, option) => {
        maps[option.value] = option.label;
        return maps;
      }, {});

      const labels = [];
      const values = isArray(value) ? value : [ value ];
      for (const value of values) {
        labels.push(maps[value] || value);
      }

      return labels.join(', ');
    },
    datetime(value, subtype = 'date') {
      if (!value) {
        return '';
      }

      const date = new Date(value);
      const format = (() => {
        if (subtype == 'datetime') {
          return 'yyyy-MM-dd hh:mm:ss';
        } 

        return 'yyyy-MM-dd';
      })();

      return getFormatDate(date, format);
    }
  },
  methods: {
    reset() {
      this.layout = '';
      this.options = {};
      this.data = {
        rows: [],
        pagination: {
          page: 0,
          size: 20
        },
      };
      this.fields = [];
      this.search = [];
      this.alias = [];
      this.emport = {
        visible: false,
        data: [
          {
            prop: 'files',
            type: 'Array',
            label: '上传文件',
            input: {
              type: 'upload',
              secure: 100
            }
          }
        ]
      };
    },
    async init() {
      this.reset();

      const { form, inform, secret, mode } = this.$route.query;

      {
        const { data: alias } = await http({
          url: '/form/alias',
        }); 

        Vue.set(this, 'alias', alias.alias.map((alias) => {
          return { label: alias, value: alias };
        }));
      }

      {
        const { data: setting } = await http({
          method: 'post',
          url: '/form/find',
          params: {
            form: 'system_forms'
          },
          data: {
            query: {
              form
            },
            alias: this.getAlias(),
            secret
          }
        });

        Vue.set(this, 'layout', (() => {
          const layout = (setting.data[0] || {}).layout || [];
          if (mode == 'boot' && (!layout || !layout.length)) {
            return [ 'import' ];
          }

          return layout;
        })());
        Vue.set(this, 'options', (setting.data[0] || {}).options || {});
      }

      {
        this.fields = [];

        const { data: fields } = await http({
          method: 'post',
          url: '/form/find',
          params: {
            form: 'system_form_fields'
          },
          data: {
            query: {
              form
            },
            sort: {
              sequence: 'asc'
            },
            alias: this.getAlias(),
            secret
          }
        });
        Vue.set(this, 'fields', fields.data
          .map((field) => {
            if (!field.datagrid) {
              field.datagrid = {};
            }

            return field;
          })
          .filter(field => field.datagrid.type != 'hidden'));
      }

      {
        if (this.layout.indexOf('search') != -1) {
          const search = [];

          if (form == 'system_forms' || form == 'system_form_fields') {
            search.push({
              prop: 'alias',
              label: '数据库',
              type: 'text',
              input: {
                type: 'select',
                value: this.$route.query.alias || this.alias[0].value,//this.getAlias(),
                options: this.alias
              }
            });
          }

          const fields = this.fields.filter(field => field.search);
          if (fields && fields.length) {
            search.push({
              prop: 'prop',
              label: '属性',
              type: 'text',
              input: {
                clearable: true,
                type: 'select',
                options: fields.map((field) => {
                  return {
                    label: field.label,
                    value: field.prop
                  };
                })
              }
            });

            search.push({
              prop: 'value',
              label: '请输入',
              type: 'text',
              input: {
                type: 'text'
              }
            });
          }

          Vue.set(this, 'search', search);
        }
      }

      {
        this.data.pagination = {
          page: 0,
          size: 20
        };

        const { data: value } = await this.getValue();
        Vue.set(this, 'data', value);
      }
    },
    onCreate() {
      const { form, inform = '', foreign } = this.$route.query;
      const alias = this.getAlias();
      this.$router.push({
        path: `/form/field?operation=create&form=${form}&inform=${inform}&alias=${alias}&foreign=${foreign}`,
      });
    },
    onUpdate(selects) {
      const { form, inform = '', foreign } = this.$route.query;
      const alias = this.getAlias();
      this.$router.push({
        path: `/form/field?operation=update&_id=${selects[0]._id}&form=${form}&inform=${inform}&alias=${alias}&foreign=${foreign}`
      });
    },
    async onRemove(selects) {
      await this.$confirm('您确定要删除选中的记录?');

      try {
        const { form, inform = '' } = this.$route.query;

        const { data } = await http({
          method: 'post',
          url: '/form/remove',
          params: {
            form,
          },
          data: {
            queries: selects.map(({ _id }) => {
              return {
                _id
              };
            }),
            alias: this.getAlias()
          }
        });

        this.onPagination(this.data.pagination);

      } catch (ex) {
        this.$notify.error({
          title: '错误',
          message: '删除失败'
        });
      }
    },
    onSort(selects) {
      //console.dir(selects);
    },
    onChange(select) {
      //console.dir(select);
    },
    onLink(select, link) {
      const url = swig.compile(link.value)({
        row: select,
        rows: this.data,
        config
      });

      if (link.target == 'blank') {
        return window.open(url);
      }

      this.$router.push({
        path: url
      });
    },
    async onPagination({ page, size }) {
      const { data } = await this.getValue({
        pagination: {
          page,
          size
        }
      });

      Vue.set(this, 'data', data);
    },
    async onSearch() {
      const { data } = await this.getValue();

      Vue.set(this, 'data', data);
    },
    onSearchPropChange(prop) {
      if (!prop) {
        return;
      }

      const fields = this.search;
      const index = (() => {
        for (let i = 0, ii= fields.length; i < ii; i++) {
          if (fields[i].prop == 'value') {
            return i;
          }
        }
        return -1;
      })();

      fields[ index ].input = prop.input.value === '' ? {
        prop: 'value',
        label: '请输入',
        type: 'text',
        input: {
          type: 'text'
        }
      } : this.fields.filter(field => field.prop == prop.input.value)[0].input;
    },
    getAlias() {
      const { form } = this.$route.query;
      const field = this.search.filter(field => field.prop == 'alias')[0];
      const alias = (form == 'system_forms' || form == 'system_form_fields' ? 
        (field ? field.input.value : this.alias[0].value) : '') || this.$route.query.alias;

      if (!alias) {
        throw {
          err_desc: '数据库未设置'
        };
      }

      return alias;
    },
    getForeign() {
      const { foreign = '' } = this.$route.query;
      return decodeURIComponent(foreign).split(',').reduce((foreigns, kv) => {
        const key = kv.split(':')[0];
        const val = kv.split(':')[1];

        if (!isEmpty(key) && !isEmpty(val)) {
          foreigns[ key ] = val;
        }

        return foreigns;
      }, {});
    },
    getQuery() {
      const { form, inform = '', secret } = this.$route.query;
      const { search, data } = this;
      const foreign = this.getForeign();

      const query = {};

      const { value: prop, type } = (search.filter(field => field.prop == 'prop')[0] || {}).input || {};
      const { value, type: inputType } = (search.filter(field => field.prop == 'value')[0] || {}).input || {};

      if (prop && value) {
        if (prop == '_id') {
          query[ prop ] = value;
        }
        else if (inputType == 'select') {
          query[ prop ] = value;
        } else {
          query[ prop ] = {
            $regex: value,
            $options: 'i'
          };
        }
      }

      if (form == 'system_form_fields' && inform) {
        query.form = inform;
      }

      if (!isEmptyObject(foreign)) {
        Object.assign(query, foreign);
      }

      return query;
    },
    async getValue({ pagination } = {}) {
      try {
        const { form, inform = '', secret } = this.$route.query;
        const { search, data } = this;
        pagination = pagination || data.pagination;
        Object.assign(data.pagination, pagination);

        return await http({
          method: 'post',
          url: '/form/find',
          params: {
            form,
          },
          data: {
            query: this.getQuery(),
            pagination,
            sort: form == 'system_form_fields' && !inform ? {
              form: 'asc'
            } : {
              sequence: 'asc'
            },
            alias: this.getAlias(),
            secret
          }
        });
      } catch (ex) {
        this.$notify.error({
          title: '错误',
          message: ex.err_desc || '出错啦'
        });
      }
    },
    onImport() {
      this.emport.visible = true;
      this.emport.data[0].input.value = null;
      this.$mask.show();
    },
    async onImportSubmit() {
      this.emport.visible = false;
      this.$mask.hide();

      const files = getData(this.emport, 'data[0].input.value');
      if (!files || !files.length) {
        return;
      }

      const { form, inform = '', secret } = this.$route.query;
      const { data, headers } = await http({
        method: 'post',
        url: '/form/import',
        params: {
          form
        },
        data: {
          files,
          alias: this.getAlias(),
          secret
        }
      });

      await this.onSearch();
    },
    onImportCancel() {
      this.emport.visible = false;
      this.$mask.hide();
    },
    async onExport(selects) {
      const { form, inform = '', secret } = this.$route.query;
      const { data, headers } = await http({
        method: 'post',
        url: '/form/export',
        responseType: 'blob',
        params: {
          form
        },
        data: {
          query: this.getQuery(),
          alias: this.getAlias(),
          pagination: this.data.pagination,
          secret,
          _ids: selects.map(({ _id }) => {
            return _id;
          }),
        }
      });

      const filename = headers['content-disposition']
        .match(/filename=(\S+)/i)[1];
      const fileReader = new FileReader();
      fileReader.readAsDataURL(data);
      fileReader.onload = (ev) => {
        const $a = $(`<a download=${filename} href=${ev.target.result}></a>`).appendTo($('body'));
        $a[0].click();
        $a.remove();
      };
    },
    async onAction(action, selects = []) {
      const { form, inform = '', secret } = this.$route.query;

      try {
        const { data } = await http({
          method: 'post',
          url: '/form/hook',
          timeout: action.timeout - 0,
          data: {
            _ids: selects.map(({ _id }) => {
              return _id;
            }),
            alias: this.getAlias(),
            form,
            action,
          }
        });

        if (data.msg) {
          this.$notify.success({
            title: '成功',
            message: data.msg || ''
          });
        }
      } catch (ex) {
        this.$notify.error({
          title: '调用失败',
          message: ex.err_desc || '出错了',
          duration: 0
        });
      }

      this.onSearch();
    }
  },
  async mounted() {
    this.init();
  },
  watch: {
    $route(to, from) {
      this.init();
    }
  }
};
</script>
