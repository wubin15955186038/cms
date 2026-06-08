import mongodb from './mongodb';
import mongoose from 'mongoose';
import Schemas from '../schemas';
import { deepClone, isEmptyObject, isEmpty } from '../helpers/utils';
import config from '../../config';

const SYSTEMS = [
  'system_forms',
  'system_form_fields',
  'system_acl_privileges',
  'system_acl_roles',
  'system_acl_accounts',
];

const TYPES = {
  'String': String,
  'Number': Number,
  'Date': Date,
  'Buffer': Buffer,
  'Boolean': Boolean,
  'Array': Array,
  'Mixed': mongoose.Schema.Types.Mixed
};

const FORMS = {
  forms: {},
  get({ alias, form }) {
    if (!alias || !form) {
      throw {
        err_desc: '数据库未设置'
      };
    }

    const maps = (this.forms[ alias ] || (this.forms[ alias ] = {}));
    return maps[ form ];
  },
  set({ alias, form, value }) {
    if (!alias || !form) {
      throw {
        err_desc: '数据库未设置'
      };
    }

    const maps = (this.forms[ alias ] || (this.forms[ alias ] = {}));
    return maps[ form ] = value;
  },
  clear() {
    this.forms = {};
  },
  alias() {
    const alias = [];
    for (const tmp in this.forms) {
      alias.push(tmp);
    }

    return alias;
  }
};

export default { 
  async init({ alias }) {
    for (const form of SYSTEMS) {
      await this.model({ form,  alias }); 
    }
  },
  async sync() {
    for (const alias of FORMS.alias()) {
      const connect = mongodb.getConnect({ alias });
      for (const model in connect.models) {
        delete connect.models[model];
      }
    }

    FORMS.clear = {};

    return {
      data: 'ok'
    };
  },
  async model({ form, alias = 'default', secret }) {
    const connect = mongodb.getConnect({ alias });
    if (connect.models[form]) {
      if ((FORMS.get({ form, alias }) || {}).secure) {
        if (secret != config.secret) {
          throw {
            err_desc: 'forbidden'
          };
        }
      }

      return connect.models[form];
    }
    
    if (SYSTEMS.indexOf(form) !== -1) {
      delete mongoose.connection.models[form];
      return mongodb.getConnect({ alias })
        .model(form, Schemas[form]);
    }

    const { data: forms } = await this.find({
      form: 'system_forms',
      query: {
        form
      },
      alias
    });
    if ((!forms || forms.length !== 1)) {
      return mongodb.getConnect({ alias })
        .model(form, new mongoose.Schema({}, { strict: false }));
    }

    FORMS.set({ 
      form, 
      alias,
      value: {
        secure: forms[ 0 ] && forms[ 0 ].secure
      }
    });

    if (forms[ 0 ] && forms[ 0 ].secure && secret != config.secret) {
      throw {
        err_desc: 'forbidden'
      };
    }

    const schemas = await (async () => {
      const { data: fields } = await this.find({ 
        form: 'system_form_fields',
        query: {
          form
        },
        alias
      });

      if (!fields || !fields.length) {
        return {};
      }
      return fields.reduce((schemas, field) => {
        if (field.prop.toLowerCase() == '_id') {
          return schemas;
        }

        const schema = {};
        schema.type = TYPES[ field.type ] || mongoose.Schema.Types.Mixed;

        // about index
        if (field.index && field.index.type) {
          schema.index = true;
          if (field.index.expires) {
            schema.expires = field.index.expires - 0;
          }
        }
        schemas[ field.prop ] = schema;

        return schemas;
      }, {});

    })();

    delete mongoose.connection.models[form];
    return mongodb.getConnect({ alias })
      .model(form, new mongoose.Schema(schemas, { strict: false }));
  },
  async find({ form, query, options, sort = {}, pagination, alias, secret }) { 
    if (pagination) {
      const { page, size } = pagination;
      return {
        data: deepClone(await (await this.model({ form, alias, secret })).find(query, options).sort(sort).skip(page * size).limit(size)),
        pagination: {
          page,
          size,
          total: (await this.count({ form, query, alias, secret })).data
        },
        alias
      };
    }

    return {
      data:  deepClone(await (await this.model({ form, alias, secret })).find(query, options).sort(sort)),
      alias
    };
  },
  async findOne({ form, query, options, sort = {}, pagination, alias, secret }) {
    const { data } = await this.find({ form, query, options, sort, pagination, alias, secret });

    return {
      data: data[0],
      alias
    };
  },
  async findOneAndUpdate({ form, query, doc, options, alias, secret }) {
    return {
      data: deepClone(await (await this.model({ form, alias, secret })).findOneAndUpdate(query, doc, options)),
      alias
    };
  },
  async count({ form, query, alias, secret }) { 
    return {
      data: await (await this.model({ form, alias, secret })).find(query).countDocuments(),
      alias
    };
  },
  async aggregate({ form, options, sort, pagination, alias, secret }) {
    const pipelines = [...options];
    if (sort !== undefined) {
      pipelines.push({ $sort: sort });
    }
    if (pagination) {
      const { page, size } = pagination;
      return {
        data: deepClone(await (await this.model({ form, alias, secret })).aggregate(pipelines).allowDiskUse(true).skip(page * size).limit(size)),
        pagination: {
          page,
          size,
        },
        alias
      };
    }

    return {
      data:  deepClone(await (await this.model({ form, alias, secret })).aggregate(pipelines).allowDiskUse(true)),
      alias
    };
  },
  async create({ form, doc, docs, alias, secret }) {
    const handler = async ({ form, doc }) => {
      return {
        data: deepClone(await (await this.model({ form, alias, secret })).create(doc)),
        alias
      };
    };

    const data = await (async () => {
      if (docs && docs.length) {
        return {
          data: await Promise.all(docs.map((doc) => {
            return handler({ form, doc });
          })),
          alias
        };
      }
  
      return await handler({ form, doc });
    })();

    // if (SYSTEMS.indexOf(form) != -1) {
    //   await this.sync();
    // }

    return data;
  },
  async update({ form, query, doc, docs, options, alias, secret }) {
    const handler = async ({ form, query, doc, options }) => {
      if (isEmpty(query) || isEmptyObject(query)) {
        throw {
          err_desc: 'params error'
        };
      }

      return {
        data: deepClone(await (await this.model({ form, alias, secret })).updateMany(query, doc, options)),
        alias
      };
    };

    const data = await (async () => {
      if (docs && docs.length) {
        return {
          data: await Promise.all(docs.map(({ query, doc }) => {
            return handler({ form, query, doc, options });
          })),
          alias
        };
      }
  
      return await handler({ form, query, doc, options });
    })();

    // if (SYSTEMS.indexOf(form) != -1) {
    //   await this.sync();
    // }

    return data;
  },
  async remove({ form, query, queries, options, alias, secret }) {
    const handler = async ({ form, query, options }) => {
      if (isEmpty(query) || isEmptyObject(query)) {
        throw {
          err_desc: 'params error'
        };
      }

      return {
        data: deepClone(await (await this.model({ form, alias, secret })).deleteMany(query, options))
      };
    };

    const data = await (async () => {
      if (queries && queries.length) {
        return {
          data: await Promise.all(queries.map((query) => {
            return handler({ form, query, options });
          })),
          alias
        };
      } 
  
      return await handler({ form, query, options });
    })();

    // if (SYSTEMS.indexOf(form) != -1) {
    //   await this.sync();
    // }

    return data;
  }
};
