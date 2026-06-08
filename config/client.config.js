import { isBrowser, deepClone } from './utils';

const env = process.env.NODE_ENV || 'production';
const test = process.env.TEST_ENV || '';

// load extra configs  
const extraConfig = process.env.EXT_CFG && process.env.EXT_CFG != 'undefined' ? 
  require(`${process.env.EXT_CFG}/client.config.js`) : {};

module.exports = {
  ... deepClone(
    {
      // dev
      dev: {}, 

      // production
      production: {}
    }[(isBrowser() ? (window.__TEST_ENV || window.__NODE_ENV) : '') || (test || env)],
    extraConfig,
    isBrowser() ? (window.__EXT_CFG || {}) : {}
  )
};
