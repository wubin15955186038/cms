const env = process.env.NODE_ENV || 'production';
const test = process.env.TEST_ENV || '';

module.exports = {
  ...{
    // dev
    dev: {
      'serverConfig': 'my server config'
    },

    // production
    production: {
      
    }
  }[test || env]
};
