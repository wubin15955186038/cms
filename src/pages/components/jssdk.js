import http from '../../helpers/http';
import { isBrowser, isWechat } from '../helpers/utils';

const loadConfig = new Promise((resolve, reject) => {
  if (!isBrowser() || !isWechat()) {
    return ;
  }

  const $ = window.Zepto;

  $.ajax({
    type: 'get',
    url: '/api/jssdk/configck',
    data: {
      url: location.href
    },
    cache: false,
    async: true,
    dataType: 'jsonp',
    contentType: 'application/x-www-form-urlencoded;charset=UTF-8;',
    timeout: 15000,
    crossDomain: true,
    xhrFields: {
      withCredentials: true
    },
    success(data) {
      window.wx.config(data.response_body);
      window.wx.ready(() => {
        resolve();
      });
    },
    error() {
      reject();
    }
  });
});

const jssdk = {
  async onMenuShareTimeline(opts) {
    return new Promise((resolve, reject) => {
      loadConfig
        .then(() => {
          resolve(window.wx.onMenuShareTimeline(opts));
        });
    });
  },
  async onMenuShareAppMessage(opts) {
    return new Promise((resolve, reject) => {
      loadConfig
        .then(() => {
          resolve(window.wx.onMenuShareAppMessage(opts));
        });
    });
  },
  async getNetworkType() {
    return new Promise((resolve, reject) => {
      loadConfig
        .then(() => {
          wx.getNetworkType({
            success: function (res) {
              resolve(res.networkType); // 返回网络类型2g，3g，4g，wifi
            }
          });
        });
    });
  }
};

export default jssdk;
