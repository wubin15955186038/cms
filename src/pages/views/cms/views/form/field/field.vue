<template>
  <div>
    <x-form :data="data" 
    :operation="$route.query.operation" 
    @onSubmit="onSubmit" 
    @onCancel="onCancel"
    @onBack="onBack"></x-form>
  </div>  
</template>

<style lang='postcss' scoped> 

</style>

<script>
import { sleep, isObject, isArray, isDate, isBoolean, isString, getFormatDate, deepClone, isEmpty, isEmptyObject } from '../../../helpers/utils';
import http from '../../../../../../helpers/http';

export default {
  data() {
    return {
      form: null,
      data: []
    };
  },
  methods: {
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
    async onSubmit() {
      try {
        const { _id, operation, form, inform, alias, secret } = this.$route.query;
        const foreign = this.getForeign();
        
        const doc = this.data.reduce((doc, field) => {
          const prop = field.prop;
          const type = field.type;
          const value = field.input.value;

          if (!prop) {
            return doc;
          }

          doc[prop] = (() => {
            if (prop == 'form') {
              return inform || value;
            }

            switch (type) {
            case 'Array': {
              return isArray(value) ? value : JSON.parse(value || '{}');
            }
            case 'Object': {
              return isObject(value) ? value: JSON.parse(value || '{}');
            }
            case 'Boolean': {
              return isBoolean(value) ? value : !!value;
            }
            case 'Date': {
              return isDate(value) ? value : new Date(value);
            }
            case 'Number': {
              return value - 0;
            }
            default: {
              if (field.input.type == 'datepicker') {
                return getFormatDate(new Date(value), 'yyyy-MM-dd');
              }

              return value || '';
            }
            }
          })();

          return doc;
        }, {});

        delete doc._id;

        if (!isEmptyObject(foreign)) {
          Object.assign(doc, foreign);
        }
        console.log(doc);
        const { data } = await http({
          method: 'post',
          url: operation == 'create' ? 
            '/form/create' : '/form/update',
          params: {
            form,
          },
          data: {
            query: operation == 'create' ? {} : { _id },
            doc,
            alias,
            secret
          }
        });

        // after hook
        {
          const { options } = this.form;
          if (options && options.hooks && options.hooks.after) {
            const { data: hook } = await http({
              method: 'post',
              url: '/form/hook',
              data: {
                _ids: [ data.data._id || _id ],
                operation,
                alias,
                form,
                action: options.hooks.after
                //hook: isObject(options.hooks.after) ? options.hooks.after.url: options.hooks.after
              },
              timeout: options.hooks.after.timeout,
            });
          }
        }

        this.$router.go(-1);
      } catch (ex) {
        this.$notify.error({
          title: '错误',
          message: ex
        });
      }
    },
    onCancel() {
      this.$router.go(-1);
    },
    onBack() {
      this.$router.go(-1);
    }
  },
  async mounted() {
    const { _id, operation, form, inform, alias, secret } = this.$route.query;

    const { data: forms } = await http({
      method: 'post',
      url: '/form/find',
      params: {
        form: 'system_forms'
      },
      data: {
        query: {
          form
        },
        alias
      }
    });
    this.form = forms.data[0];

    // after hook
    {
      const { options } = this.form;
      if (options && options.hooks && options.hooks.before) {
        const { data: hook } = await http({
          method: 'post',
          url: '/form/hook',
          data: {
            _ids: [ _id ],
            operation,
            alias,
            form,
            hook: options.hooks.before,
          }
        });
      }
    }
    
    const [ fields, value ] = await Promise.all([
      http({
        method: 'post',
        url: '/form/find',
        params: {
          form: 'system_form_fields',
        },
        data: {
          query: {
            form
          },
          sort: {
            sequence: 'asc'
          },
          secret,
          alias
        }
      }),
      operation == 'create' ? Promise.resolve() : http({
        method: 'post',
        url: '/form/find',
        params: {
          form,
        },
        data: {
          query: {
            _id
          },
          secret,
          alias
        }
      }),
    ]);

    this.data = fields.data.data.map((field) => {
      return deepClone(
        field,
        {
          input: {
            value: (() => {
              if (operation == 'create') {
                return '';
              }

              const val = value.data.data[0][ field.prop ];
              const stringify = (val) => {
                return isString(val) ? val : JSON.stringify(val, null, 2);
              };

              const type = field.input.type;
              const subtype = field.input.subtype;
              switch (field.input.type) {
              case 'text': {
                return stringify(val);
              }
              case 'select': {
                return val;//subtype == 'multiple' ? val : stringify(val);
              }
              case 'checkbox': {
                return val || [];
              }
              default: {
                return val;
              }
              }
            })()
          }
        }
      );
    });
  }
};
</script>
