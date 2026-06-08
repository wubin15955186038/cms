import utils from 'loader-utils';
import { tgtURL, abs2rel } from '../helpers/utils';
import config from '../../config';
import url from 'url';
import qs from 'qs';

export default function () {
  const {__defer = 'true', __referer = '__not-enable__'} = qs.parse(url.parse(this.options.entry.entry).query);

  if (config.env == 'production' || this.target == 'node' 
    || __defer === 'false') {
    return `
      module.exports = require(${utils.stringifyRequest(this, '!!' + this.remainingRequest)}).default;
    `;
  }

  const relpath = abs2rel(this.resourcePath);
  const remote = tgtURL(relpath);
  const library = relpath
    .replace(/\.\w+$/, '')
    .replace(/\\/gmi, '/')
    .replace(/[\/|-]/gmi, '_');

  return `
    module.exports = function () {
      return new Promise(function (resolve) {
        var script = document.createElement('script');
        script.type = 'text/javascript';
        script.onload = function () {
          resolve(window.${library}.default);
        };
        
        script.src = '${remote}?__library=${library}';
        document.getElementsByTagName('head')[0].appendChild(script);
      });
    };  
  `;
}


