const requestAnimationFrame = window.requestAnimationFrame	||
  window.webkitRequestAnimationFrame ||
  window.mozRequestAnimationFrame	||
  window.oRequestAnimationFrame ||
  window.msRequestAnimationFrame ||
  function () {
    window.setTimeout(callback, 1000 / 60)
  };

const tools = {
  date(s) {
    if (!s) {
      return void 0;
    }
    const rst = (/(\d+)-(\d+)-(\d+)\s+(\d+):(\d+):(\d+)/.exec(s));
    const y = rst[1] - 0;
    const m = rst[2] - 1;
    const d = rst[3] - 0;
    const hh = rst[4] - 0;
    const mi = rst[5] - 0;
    const ss = rst[6] - 0;
    return new Date(y, m, d, hh, mi, ss);
  },

  format(date, fmt) {
    if (!date) {
      return void 0;
    }

    const o = {
      'M+': date.getMonth() + 1,
      'd+': date.getDate(),
      'h+': date.getHours(),
      'm+': date.getMinutes(),
      's+': date.getSeconds(),
      'q+': Math.floor((date.getMonth() + 3) / 3)
      //'S': date.getMilliseconds()
    };

    if (/(y+)/.test(fmt)) {
      fmt = fmt.replace(RegExp.$1, (date.getFullYear().toString()).substr(4 - RegExp.$1.length));
    }

    for (const k of Object.keys(o)) {
      if (new RegExp(`(${k})`).test(fmt)) {
        fmt = fmt.replace(RegExp.$1, (RegExp.$1.length === 1) ?
          (o[k]) : ((`00${o[k]}`).substr((o[k].toString()).length)));
      }
    }

    return fmt;
  },

  numeric (v, scales, fixed) {
    if (typeof v === 'undefined') {
      return v;
    }

    v = v || 0;

    if (null == scales) {
      scales = [{value: 10000, unit: '万'}, {value: 100000000, unit: '亿'}, {value: 1000000000000, unit: '万亿'}];
    }


    if (null == fixed) {
      fixed = 2;
    }

    for (var i = scales.length - 1; i >= 0; i--) {
      const scale = scales[i];
      if (1 <= v / scale.value) {
        return (v / scale.value).toFixed(fixed) + scale.unit;
      }
    }

    return v.toFixed(fixed);
  },

  delay: function (callback) {
    requestAnimationFrame(callback);
  },

  storage: function (k, v) {
    if (!root.localStorage)
      return helper.cookie(k, v);
    if ('undefined' == typeof v) //read
      return root.localStorage.getItem(k);
    else
      return root.localStorage.setItem(k, v);
  }

};

export default tools;
