import globalConfig from '../../../../../../config';

const env = process.env.NODE_ENV || 'dev';
const test = process.env.TEST_ENV || '';

// use webpack env to sep server and client config
// so server config cannot be seen in client
// do not modify anything here
const targetConfig = require(process.env.TARGET == 'client' ? 
  './client.config.js' : './server.config.js');

export default {
  project: 'example/vue',
  ...{
    // dev
    dev: {
      
    },

    // production
    production: {
      
    }
  }[test || env],
  ...targetConfig,
  ...globalConfig,
};
