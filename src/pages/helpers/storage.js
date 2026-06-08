

class Storage {
  constructor(type) {
    this.type = type;
  }

  get(key) {
    return JSON.parse(window[this.type].getItem(key) || 'null');
  }

  set(key, value) {
    return window[[this.type]].setItem(key, JSON.stringify(value));
  }

  remove(key, value) {
    return window[[this.type]].removeItem(key);
  }
}

export default {
  local: new Storage('localStorage'),
  session: new Storage('sessionStorage'),
};
