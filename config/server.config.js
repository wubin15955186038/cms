import { isBrowser, deepClone } from './utils';

const env = process.env.NODE_ENV || 'production';
const test = process.env.TEST_ENV || '';

// load extra configs  
const extraConfig = process.env.EXT_CFG && process.env.EXT_CFG != 'undefined' ? 
  require(`${process.env.EXT_CFG}/server.config.js`) : {};

module.exports = {
  port: 3056,
  mirage: {
    enable: false,
    limit: 3
  },
  upload: {
    maxFileSize: 500 * 1024 * 1024
  },
  secret: 'MSUhkiRznKiExsXf',
  jwtsecret: 'MSUhkiRznKiExsXf',
  administrator: {
    uid: 'admin',
    pwd: 'abcd@1234'
  },
  acl: {
    alias: 'gt-ums',
    prefix: 'ums_acl_',
  },
  ... deepClone(
    {
      // dev
      dev: {
        
        mongodb: [
          {
            alias: 'gt-ums',
            uri: 'mongodb://172.50.1.179:27017/gt-ums-dev',
            user: 'gt-ums-dev',
            password: 'abcd@1234',
            poolSize: 2,
            session: {
              secret: 'abcd@1234',
              maxAge: 2 * 60 * 60 * 1000
            }
          },
          {
            alias: 'gt-nfs',
            uri: 'mongodb://172.50.1.179:27017/gt-nfs-dev',
            user: 'gt-nfs-dev',
            password: 'abcd@1234',
            poolSize: 2
          },
          {
            alias: 'gt-msg',
            uri: 'mongodb://172.50.1.179:27017/gt-msg-dev',
            user: 'gt-msg-dev',
            password: 'abcd@1234',
            poolSize: 2,
          },
          {
            alias: 'wx-server',
            uri: 'mongodb://172.50.1.179:27017/wx-server-dev',
            user: 'wx-server-dev',
            password: 'abcd@1234',
            poolSize: 2,
          },
          {
            alias: 'mp-info',
            uri: 'mongodb://172.50.1.179:27017/mp-info-dev',
            user: 'mp-info-dev',
            password: 'abcd@1234',
            poolSize: 2,
          },
        ],
        GTUMSHost: 'http://127.0.0.1:3056',
        GTNFSHost: 'http://172.50.1.183:3058',
        logger: {
          level: 'debug',
          maxsize: 100 * 1024 * 1024
        }
      },

      // production
      production: {
        logger: {
          level: 'warn',
          maxsize: 100 * 1024 * 1024
        },
      }
    }[(isBrowser() ? (window.__TEST_ENV || window.__NODE_ENV) : '') || (test || env)],
    extraConfig
  )
};
