const config = require('../../config');

const regexLetterAndNum = /^(?=.*[0-9])(?=.*[a-zA-Z])([a-zA-Z0-9]{6,16})$/g;

export const _require = (path) => {
  return require(path);
};

export const noop = () => {};

export const isOnlyLetterAndNum = str => {
  regexLetterAndNum.lastIndex = 0;
  return regexLetterAndNum.test(str);
};

export const tgtRoute = (route) => {
  return (`${config.baseUrl}${route}`).replace(/\\/gmi, '/');
};

export const srcRoute = (url) => {
  return (url.replace(new RegExp(`^${config.baseUrl}`), '')).replace(/\\/gmi, '/');
};

export const tgtURL = (url) => {
  const tgtBase = config.env == 'production' ?
    config.cdnUrl : config.baseUrl;
  return (`${tgtBase}${url.replace(/\\/gmi, '/').replace(/^\/pages/, '')}`).replace(/\\/gmi, '/');
};

export const srcUrl = (url) => {
  const tgtBase = config.env == 'production' ?
    config.cdnUrl : config.baseUrl;
 
  return (url.replace(new RegExp(`^${tgtBase}`), '/pages')).replace(/\\/gmi, '/');
};

export const getExtname = (pathname) => {
  const path = _require('path');
  return path.extname(pathname);
};

export const calcMD5 = (str, len = 12) => {
  const crypto = _require('crypto');
  const md5 = crypto.createHash('md5').update(str).digest('hex');
  return md5.substring(md5.length - len, md5.length);
};

export const isEmpty = (val) => { 
  return typeof val === 'undefined' || val === null;
};

export const isNumber = (val) => {
  if (isEmpty(val) || val === '') {
    return false;
  }

  return !isNaN(val);
};

export const isZero = (val) => {
  if (!isNumber(val)) {
    return false;
  }

  return Math.abs(val) < 0.0000000001;
};

export const isBoolean = (val) => {
  return typeof val == 'boolean';
};

export const isString = (val) => {
  return typeof val == 'string';
};

export const isDate = (val) => {
  return val instanceof Date;
};

export const isArray = (val) => {
  return Object.prototype.toString.call(val) === '[object Array]';
};

export const isObject = (obj) => {
  if (isEmpty(obj)) {
    return false;
  }

  return typeof obj === 'object';
};

export const isEmptyObject = (obj) => {
  if (isEmpty(obj)) {
    return true;
  }

  if (typeof obj !== 'object') {
    return false;
  }

  for (const key in obj) {
    return false;
  }

  return true;
};

export const isEqualObject = (obj0, obj1, filters) => {
  if (obj0 === obj1) {
    return true;
  }
  else {
    const keys0 = Object.getOwnPropertyNames(obj0).filter(key => filters.indexOf(key) == -1);
    const keys1 = Object.getOwnPropertyNames(obj1).filter(key => filters.indexOf(key) == -1);

    if (keys0.length !== keys1.length) {
      return false;
    }

    for (const key of keys0) {
      if (obj0[key] !== obj1[key]) {
        return false;
      }
    }
    return true;
  }
};

export const dropEmpty = (obj) => {
  if (!isObject(obj) || isEmpty(obj)) {
    return obj;
  }

  for (const key in obj) {
    if (isEmpty(obj[key])) {
      delete obj[key];
    }
  }

  return obj;
};

export const promisify = (handler) => {
  return (...args) => {
    return new Promise((resolve, reject) => {
      handler.call(this, ...args, (err, data) => {
        if (err) {
          reject(err);
        }

        resolve(data);
      });
    });
  };
};

export const mkdirs = (dirname) => {
  const fs = _require('fs');
  const path = _require('path');
  const dirs = dirname.split(path.sep);
  for (let i = 1, ii = dirs.length; i < ii; i++) {
    const tmp = dirs.slice(0, i + 1).join(path.sep);

    if (!fs.existsSync(tmp)) {
      fs.mkdirSync(tmp);
    }
  }
};

export const getfiles = (filepath) => {
  const fs = _require('fs');
  const path = _require('path');

  const dirs = []; 
  const iterator = (filepath) => {
    const stat = fs.statSync(filepath);
    if (!stat || !stat.isDirectory()) { 
      return dirs.push(filepath);
    } 
    fs.readdirSync(filepath)
      .forEach((subpath) => iterator(path.join(filepath, subpath)));
  };

  iterator(filepath);

  return dirs;
};

export const readline = (filepath) => {
  const fs = _require('fs');
  const readline = _require('readline');

  return new Promise((resolve, reject) => {
    const reader = readline.createInterface({
      input: fs.createReadStream(filepath)
    });
    const lines = [];
    reader.on('line', (line) => {
      lines.push(line);
    });
    reader.on('close', () => {
      resolve({ lines });
    });
  });
};

export const readfile = (filepath) => {
  const fs = _require('fs');
  return fs.readFileSync(filepath);
};

export const readFileSync = readfile;

export const readFileAsync = (filepath) => {
  const fs = _require('fs');

  return promisify(fs.readFile)(filepath);
};

export const writefile = (filepath, content) => {
  const fs = _require('fs');
  const path = _require('path');
  mkdirs(path.dirname(filepath));
  fs.writeFileSync(filepath, content);
};

export const writeFileSync = writefile;

export const writeFileAsync = async (filepath, content) => {
  const fs = _require('fs');
  const path = _require('path');

  mkdirs(path.dirname(filepath));

  return promisify(fs.writeFile)(filepath, content);
};

export const readFileFromStream = (filepath) => {
  const fs = _require('fs');
  return fs.createReadStream(filepath);
};

export const writeFileFromStream = async (filepath, rstream) => {
  const fs = _require('fs');
  const path = _require('path');
  mkdirs(path.dirname(filepath));
  return new Promise((resolve, reject) => {
    const wstream = fs.createWriteStream(filepath);
    rstream.on('data',function(chunk) {
      wstream.write(chunk); 
    });
    rstream.on('end',function() {
      wstream.end();
      resolve(fs.statSync(filepath));
    });
  });
};

export const hashfile = (filepath) => {
  const fs = _require('fs');
  const path = _require('path');
  const buffer = fs.readFileSync(filepath);
  const hash = calcMD5(buffer);

  return {
    name: path.basename(filepath).replace(/\.\w+$/, ($0) => {
      return `.${hash}${$0}`;
    }),
    buffer
  };
};

export const cpfile = ({from, to}) => {
  const fs = _require('fs');
  const path = _require('path');

  mkdirs(path.dirname(to));

  fs.writeFileSync(to, fs.readFileSync(from));
};

export const rel2abs = (relpath) => { 
  const path = _require('path');
  return path.join(__dirname, `..${path.sep}${relpath}`).replace(/\//gmi, path.sep);
};

export const abs2rel = (abspath) => {
  const path = _require('path');
  const basedir = path.join(__dirname, '../..').replace(/\\/gmi, '/').replace(/\w+:/, '');
  return abspath.replace(/\w+:/, '').replace(/\\/gmi, '/').replace(new RegExp(`^${basedir}/[^/]+`), '').replace(/\//gmi, path.sep);
};

export const abssrc = (relpath) => {
  const path = _require('path');
  return path.join(__dirname, `../../src/${path.sep}${relpath}`).replace(/\//gmi, path.sep);
};

export const absdest = (relpath) => {
  const path = _require('path');
  return path.join(__dirname, `../../dest/${path.sep}${relpath}`).replace(/\//gmi, path.sep);
};

export const abstmp = (relpath) => {
  const path = _require('path');
  return path.join(__dirname, `../../.tmp/${path.sep}${relpath}`).replace(/\//gmi, path.sep);
};

export const isBrowser = () => {
  return typeof window !== 'undefined';
};

export const isServer = () => {
  return !isBrowser();
};

export const getData = (obj, key) => {
  if (obj == null) {
    return obj || null;
  }

  const props = key.split('.');
  const prop = props.shift();
  const tmp = ((obj, prop) => {
    const matches = prop.match(/(\w*)\[(\w+)\]/);
    if (!matches) {
      return obj[prop];
    } 

    const tmp = matches[1] ? 
      (obj[matches[1]] || []) : obj;

    // array, like d5[3]
    return tmp[matches[2]];
  })(obj, prop);

  if (props.length == 0) {
    return !isEmpty(tmp) ? tmp : null;
  } else {
    return getData(tmp || null, props.join('.'));
  }
};

export const setData = (obj, key, value) => {
  const props = key.split('.');
  const prop = props.shift();
  if (props.length == 0) {
    return obj[prop] = value;
  }

  //obj[prop] || (obj[prop] = {})
  const tmp = ((obj, prop) => {
    const matches = prop.match(/(\w+)\[(\w+)\]/);
    // normal obj
    if (!matches) {
      return obj[prop] || (obj[prop] = {});
    } 

    // array, like d5[3]
    const key = matches[1];
    const index = matches[2];
    const arr = obj[key] || (obj[key] = []);
    return arr[index] || (arr[index] = {});
  })(obj, prop);
  return setData(tmp, props.join('.'), value);
};

export const radom = (m = 0, n = 100000000) => {
  return Math.floor(Math.random() * (n - m + 1)) + m;
};

export const queryString = (url) => {
  const qs = {};
  var matches = url.match(/[^=?&#]+=[^=?&#]+/g);
  if (matches) {
    for (const match of matches) {
      const kv = match.split('=');
      qs[kv[0]] = kv[1];
    }
  }
  return qs;
};

export const sleep = (delay) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve();
    }, delay);
  });
};

export const range = (start, end) => {
  const arr = [];
  for (let i = start; i <= end; i++) {
    arr.push(i);
  }
  return arr;
};

export const getDateTime = (s) => {
  const exec = (/(\d+)-(\d+)-(\d+)\s+(\d+):(\d+):(\d+)/.exec(s));
  const year = exec[1] - 0;
  const month = exec[2] - 1;
  const date = exec[3] - 0;
  const hh = exec[4] - 0;
  const mi = exec[5] - 0;
  const ss = exec[6] - 0;
  return new Date(year, month, date, hh, mi, ss);
};

export const getFormatDate = (date, format = 'yyyy-MM-dd hh:mm:ss') => {
  const obj = {
    'M+': date.getMonth() + 1,
    'd+': date.getDate(),
    'h+': date.getHours(),
    'm+': date.getMinutes(),
    's+': date.getSeconds(),
    'q+': Math.floor((date.getMonth() + 3) / 3),
    'S': date.getMilliseconds()
  };

  if (/(y+)/.test(format)) {
    format = format.replace(RegExp.$1, (date.getFullYear() + '').substr(4 - RegExp.$1.length));
  }

  for (const key in obj) {
    if (new RegExp(`(${key})`).test(format)) {
      format = format.replace(RegExp.$1, (RegExp.$1.length == 1) ?
        (obj[key]) : ((`00${obj[key]}`).substr((obj[key] + '').length)));
    }
  }

  return format;
};

let counter = 0;
export const getUnique = (prefix) => {
  return `${prefix || ''}${counter++}`;
};

export const getBrowser = (userAgent) => {
  //MSIE 8.0
  if (/MSIE 8/gmi.test(userAgent)) {
    return 'ie8';
  }

  return 'others';
};

export const fill = (arr = [], val, start, end) => {
  for (let i = start; i < end; i++) {
    arr[i] = val;
  }
  return arr;
};

export const exec = (cmd, prefix) => {
  const exec = require('child_process').exec;
  const process = exec(cmd); 

  process.stdout.on('data', (data) => { 
    console.log(`${prefix}::OUT: ` + data);
  }); 

  process.stderr.on('data', (data) => { 
    console.log(`${prefix}::ERROR: ` + data);
  }); 

  process.on('exit', (code, signal) => { 
    console.log(`${prefix}:: EXIT: ${signal} ` + code);
  });
};

export const qs = {
  stringify(obj = {}) {
    const arr = [];
    for (const key in obj) {
      arr.push(`${key}=${obj[key]}`);
    }
    return arr.join('&');
  },
  parse(qs = '') {
    if (!qs) {
      return {};
    }

    const obj = {};
    const arr = qs.split('&');
    for (const item of arr) {
      const kv = item.split('=');
      obj[kv[0]] = kv[1];
    }
    return obj;
  }
};

export const deepClone = (destObj, ...srcObjs) => {
  destObj = JSON.parse(JSON.stringify(destObj));

  const iterator = (destObj, srcObj) => {
    if (isArray(srcObj)) {
      destObj = destObj || (destObj = []);

      for (let i = 0, ii = srcObj.length; i < ii; i++) {
        if (srcObj[i]) {
          destObj[i] = iterator(destObj[i], srcObj[i]);
        }
      }

      return destObj;
    } 

    if (isObject(srcObj)) {
      destObj = destObj || (destObj = {});

      for (const key in srcObj) {
        destObj[key] = iterator(destObj[key], srcObj[key]);
      }

      return destObj;
    }
    
    return destObj = srcObj;
  };

  for (const srcObj of srcObjs) {
    destObj = iterator(destObj, srcObj);
  }

  return destObj;
};

export const toCamelCase = (str) => {
  return str.replace(/-(\w)/g, ($0, $1) => {
    return $1.toUpperCase();
  });
};

export const streamToBuffer = (stream) => {
  return new Promise((resolve, reject) => {
    const buffers = [];
    stream.on('error', reject);
    stream.on('data', (data) => buffers.push(data));
    stream.on('end', () => resolve(Buffer.concat(buffers)));
  });
};













