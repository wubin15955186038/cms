import form from '../helpers/form';
import config from '../../config';

export default (app) => {
  const sessionDB = (() => {
    if (config.mongodb) {
      for (const db of config.mongodb) {
        if (db.session) {
          return {
            type: 'mongodb',
            ...db
          };
        }
      }
    }
  })();

  switch (sessionDB.type) {
  case 'mongodb': {
    const session = require('koa-session');
    const { alias } = sessionDB;

    // koa-session-mongoose does not support multi connections

    app.keys = [sessionDB.session.secret];

    return session({
      key: 'ums:sessionid',
      maxAge: sessionDB.session.maxAge,
      renew: true,
      rolling: true,
      store: {
        async get(key, maxAge, { rolling }) {
          const { data } = await form.find({ 
            form: 'system_sessions',
            query: {
              key
            },
            alias,
            secret: config.secret
          });

          return (data[0] || {}).session || {};
        },
        async set(key, session, maxAge, { rolling, changed }) {
          if (changed || rolling) {
            await form.update({ 
              form: 'system_sessions',
              query: {
                key
              },
              doc: {
                $set: {
                  key,
                  session,
                  updated: new Date
                }
              },
              options: {
                upsert: true
              },
              alias,
              secret: config.secret
            });
          }

          return session;
        },
        async destroy(key) {
          await form.remove({ 
            form: 'system_sessions',
            query: {
              key
            },
            alias,
            secret: config.secret
          });
        }
      }
    }, app);
  }
  }
};
