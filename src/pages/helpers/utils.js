import * as utils from '../../helpers/utils';

for (const fn in utils) {
  module.exports[fn] = utils[fn];
}

export const isAndroid = () => {
  return /android/i.test(navigator.userAgent);
};

export const isIPhone = () => {
  return /iphone/i.test(navigator.userAgent);
};

export const isMobile = () => {
  return isAndroid() || isIPhone();
}; 

export const isWechat = () => {
  return /micromessenger/i.test(navigator.userAgent);
}; 
 

