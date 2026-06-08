const env = process.env.NODE_ENV || 'production';
const test = process.env.TEST_ENV || '';

module.exports = {

  ...{
    // dev
    dev: {
      'clientConfig': 'my client config'
    }, 

    // production
    production: {
     
    }
  }[test || env]
};
