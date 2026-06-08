import * as utils from '@/pages/helpers/utils.js';

for (const fn in utils) {
  module.exports[fn] = utils[fn];
}

export const getColor = (val) => {
  val = val || '' - 0;

  if (0.0001 < val) {
    return '#cb4236';
  } else if (-0.0001 > val) {
    return '#008000';
  } {
    return '#999999';
  }
};

export const getSign = (val) => {
  val = val || '' - 0;

  if (0.0001 < val) {
    return '+';
  } else if (-0.0001 > val) {
    return '';
  } {
    return '';
  }
};

export const getExchange = (market) => {
  return {
    'sh': 101,
    'sz': 105,
    'shgt': 901,
    'szgt': 902
  }[market];
};

export const getMarket = (exchange) => {
  return {
    101: 'sh',
    105: 'sz',
    901: 'shgt',
    902: 'szgt'
  }[exchange];
};

export const getNumeric = (value) => {
  const scales = [
    {base: 1000000000000, unit: '万亿', fixed: 2},
    {base: 100000000, unit: '亿', fixed: 2},
    {base: 10000, unit: '万', fixed: 2},
    {base: 1, unit: '', fixed: 2},
  ];

  for (const {base, unit, fixed} of scales) {
    const abs = Math.abs(value / base);
    if ((abs >= 1 && abs < 10000) || base == 1) {
      return `${(value / base).toFixed(fixed)}${unit}`;
    }
  }
};

export const quoteUIFormat = ({
  id: {
    code, exchange
  },
  data: {
    now, change, roc, stock
  },
  info: {
    name
  },
  price_base
}) => {
  const scale = Math.pow(10, price_base);
  const fixed = price_base;
  const color = getColor(change);
  const sign = getSign(change);
  const handover = (stock && stock.turnover_rate || 0) / 100;

  return {
    name,
    exchange,
    code,
    now: {
      text: (now / scale).toFixed(fixed),
      color,
    },
    change: {
      text: (change / 100).toFixed(2),
      color,
    },
    rise: {
      text: `${sign}${(roc / 100).toFixed(2)}%`,
      color
    },
    handover: {
      text: `${handover}%`,
      color: ''
    }
  };
};

let counter = 0;
export const getUnique = (prefix) => {
  return `${prefix || ''}${counter++}`;
};

export const formatDate = (date, fmt) => {
  if (!date) return void 0;
  const o = {
    'M+': date.getMonth() + 1,
    'd+': date.getDate(),
    'h+': date.getHours(),
    'm+': date.getMinutes(),
    's+': date.getSeconds(),
    'q+': Math.floor((date.getMonth() + 3) / 3),
    'S': date.getMilliseconds()
  };
  if (/(y+)/.test(fmt)) fmt = fmt.replace(RegExp.$1,
    (date.getFullYear() + '').substr(4 - RegExp.$1.length));
  for (let k in o)
    if (new RegExp('(' + k + ')').test(fmt))
      fmt = fmt.replace(RegExp.$1, (RegExp.$1.length == 1) ?
        (o[k]) : (('00' + o[k]).substr(('' + o[k]).length)));
  return fmt;
};

export const timeBefore = (date) => {
  if (!(date instanceof Date)) {
    try {
      date = new Date(date);
    } catch (e) {
      return date;
    }
  }

  const timeout = (Date.now() - date.getTime()) / 1000;
  const oneMin = 60;
  const OneHour = 60 * 60;
  const OneDay = 3600 * 24;

  if (timeout < oneMin) {
    return '刚刚';
  } else if (timeout < OneHour) {
    return `${Math.floor(timeout / oneMin)}分钟前`;
  } else if (timeout < OneDay) {
    return `${Math.floor(timeout / OneHour)}小时前`;
  } else {
    return formatDate(date, 'MM-dd');
  }
};

export const getLogo = ({ market, code, type }) => {
  const config = require('../../../../config');

  if (type == 2 || type == '2') {
    return `${config.logoUrl}/stock/${market}-stock-${code}.png`;
  }

  if (type == 1 || type == '1') {
    if ('000001,000002,000003,000009,000016,000300,000903,000905,000906,399001,399005,399006,399007,399300'.indexOf(code) != -1) {
      return `${config.logoUrl}/index/${market}-${code}.png`;
    }
  }

  return `${config.logoUrl}/default.png`;

};
