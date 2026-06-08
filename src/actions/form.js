import mime from 'mime';
import swig from 'swig';
import path from 'path';
import mongoose from 'mongoose';
import xlsx from 'node-xlsx';
import http from '../helpers/http';
import formService from '../helpers/form';
import NFSService from '../helpers/nfs';
import { getFormatDate, readFileAsync, isEmpty, isEmptyObject, getDateTime, readline, streamToBuffer, writefile, isNumber } from '../helpers/utils';
import config from '../../config';

const ObjectId = mongoose.Types.ObjectId;

export default {
  async alias() {
    return {
      alias: config.mongodb.map(({ alias }) => {
        return alias;
      })
    };
  },
  async find({ ctx }) {
    const { form } = ctx.query;
    const { query, options, sort, pagination, alias, secret } = ctx.request.body;

    return await formService.find({
      form,
      query,
      options,
      sort,
      pagination,
      alias,
      secret
    });
  },
  async count({ ctx }) {
    const { form } = ctx.query;
    const { query, secret } = ctx.request.body;

    return await formService.count({
      form,
      query,
      secret
    });
  },
  async aggregate({ ctx }) {
    const { form } = ctx.query;
    const { options, alias, secret, sort, pagination } = ctx.request.body;

    return await formService.aggregate({
      form,
      alias,
      secret,
      options, 
      sort, 
      pagination
    });
  },
  async create({ ctx }) {
    const { form } = ctx.query;
    const { doc, docs, alias, secret } = ctx.request.body;

    return await formService.create({
      form,
      doc,
      docs,
      alias,
      secret
    });
  },
  async update({ ctx }) {
    const { form } = ctx.query;
    const { query, doc, docs, options, alias, secret } = ctx.request.body;

    return await formService.update({
      form,
      query,
      doc,
      docs,
      options,
      alias,
      secret
    });
  },
  async remove({ ctx }) {
    const { form } = ctx.query;
    const { query, queries, options, alias, secret } = ctx.request.body;

    return await formService.remove({
      form,
      query,
      queries,
      options,
      alias,
      secret
    });
  },
  async import({ ctx }) {
    const { form } = ctx.query;
    const { files, alias, secret } = ctx.request.body;
    const { path: filepath } = files[0];
    const extname = path.extname(filepath);

    const { stream } = await NFSService.get({
      secure: 100,
      file: {
        path: filepath
      }
    });

    if (extname == '.json') {
      const lines = stream.toString().split('\n').filter(line => !!line);
      const docs = lines.reduce((docs, line) => {
        if (line) {
          const doc = JSON.parse(line);

          delete doc._id;
          delete doc.__v;

          docs.push(doc);
        }

        return docs;
      }, []);

      const results = [];
      for (const doc of docs) {
        const result = await formService.create({
          form,
          doc,
          alias,
          secret
        });

        results.push(result);
      }

      return results;
    }

    const { data: fields } = await formService.find({
      form: 'system_form_fields',
      query: {
        form
      },
      alias,
      secret
    });
    const maps = fields.reduce((maps, field) => {
      maps[ field.prop ] = field;
      return maps;
    }, {});

    const docs = [];
    const sheets = xlsx.parse(stream);

    for (const sheet of sheets) {
      const { data: rows } = sheet;
      if (!rows || !rows.length) {
        continue;
      }
      const props = rows[0].map((cell) => {
        const matches = cell.match(/\[(\S+)\]/);
        const prop = (matches && matches[1]) ? matches[1] : cell;
        return maps[ prop ];
      });

      for (let i = 1, ii = rows.length; i < ii; i++) {
        const doc = {};
        const cells = rows[ i ];

        for (let j = 0, jj = props.length; j < jj; j++) {
          const value = cells[ j ];
          const { prop, type } = props[ j ] || {};
          if (!prop) {
            continue;
          }

          doc[ prop ] = (() => {
            if (isEmpty(value) || value === '') {
              return void 0;
            }

            switch (type) {
            case 'Date': {
              return getDateTime(value);
            }
            case 'Object': {
              return JSON.parse(value);
            }
            case 'Array': {
              return JSON.parse(value);
            }
            default: {
              return value;
            }
            }
          })();
        }

        if (!isEmptyObject(doc)) {
          docs.push(doc);
        }
      }
    }

    const results = [];
    for (const doc of docs) {
      const result = await formService.create({
        form,
        doc,
        alias,
        secret
      });

      results.push(result);
    }

    return results;
  },
  async export({ ctx }) {
    const { form } = ctx.query;
    const { query, alias, secret, _ids = [], pagination } = ctx.request.body;
    const { data: fields } = await formService.find({
      form: 'system_form_fields',
      query: {
        form
      },
      sort: {
        sequence: 'asc'
      },
      alias,
      secret
    });

    const headers = fields.map(({ prop, label }) => {
      return `${label} [${prop}]`;
    });

    const dataQuery = query;
    if (_ids && Array.isArray(_ids) && _ids.length) {
      dataQuery['_id'] = { $in: _ids.map(v => ObjectId(v)) };
    }
    const { data: values } = await formService.find({
      form,
      query: dataQuery,
      pagination,
      alias,
      secret
    });
    const rows = values.map((item) => {
      const row = [];
      for (const { prop, type } of fields) {
        const value = (() => {
          const value = item[ prop ];
          if (isEmpty(value) || value === '') {
            return value;
          }

          switch (type) {
          case 'Date': {
            return getFormatDate(new Date(value));
          }
          case 'Object': {
            return JSON.stringify(value);
          }
          case 'Array': {
            return JSON.stringify(value);
          }
          default: {
            return value;
          }
          }
        })();
        
        row.push(value);
      }
      return row;
    });

    ctx.set('content-disposition', `attachment;filename=${form}_${getFormatDate(new Date, 'yyyy-MM-dd_hhmmss')}.xlsx`);
    ctx.type = mime.getType('.xlsx');
    ctx.body = xlsx.build([
      { 
        name: form,
        data: [ headers, ...rows ]
      }
    ]);

    return false;
  },
  async upload({ ctx }) {
    const { secure } = ctx.query;
    if (isEmpty(secure) || !isNumber(secure)) {
      throw {
        err_desc: '请设置用户文件访问权限'
      };
    }

    const file = ctx.request.files.file;
    const name = file.name;
    const data = await readFileAsync(file.path);

    const { data: result } = await NFSService.set({
      secure,
      file: {
        name,
        data
      }
    });

    return result;
  },
  async hook({ ctx }) {
    const { _ids, operation, alias, form, action } = ctx.request.body;
    const url = swig.compile(action.url)(config);
    const headers = action.headers || {};
    const { data } = await http({
      headers: { ...ctx.req.headers, ...headers },
      method: action.method || 'post',
      url,
      timeout: action.timeout,
      data: {
        _ids,
        operation,
        alias,
        form
      }
    });

    return data;
  }
};
