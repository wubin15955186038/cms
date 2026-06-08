import config from '../config';
import event from '../helper/event';
import Component from './component';
import brush from '../helper/brush';

class Chart{

  constructor({el, type, options = {}}) {

    this.el = el;
    this.type = type;
    this.options = Object.assign({}, Chart.dafault, options);
    this.bbox = null;
    this.holder = null;
    this.ctx = null;

    this.initialize();
    this.render();
  }

  initialize() {
    const width = this.el.clientWidth;
    const height = this.el.clientHeight;

    let pixel = config.pixel;
    let scale = config.scale = 1 / pixel;

    //const scale = config.scale;
    const {
      margin = config.chart.margin
    } = this.options;

    // bbox
    this.bbox = {
      x0: margin.left,
      y0: margin.top,
      x1: width - margin.right,
      y1: height - margin.bottom
    };

    // init holder
    const holder = this.holder = document.createElement('div');
    holder.style.cssText = `
      position:relative;
      left: 0;
      top: 0;
      width: ${width}px;
      height: ${height}px;
    `;
    this.el.appendChild(holder);

    // init canvas
    const dataCvs = document.createElement('canvas');
    dataCvs.width = width * pixel;
    dataCvs.height = height * pixel;

    const dataImg = document.createElement('img');
    dataImg.style.cssText = dataCvs.style.cssText = `
      position:absolute;
      display: none;
      left: 0;
      top: 0;
      width: ${width}px;
      height: ${height}px;
    `;
    holder.appendChild(dataImg);

    const touchCvs = document.createElement('canvas');
    touchCvs.width = width * pixel;
    touchCvs.height = height * pixel;

    if (!config.lower_android) {
      touchCvs.style.cssText = `
        position:absolute;
        left: 0;
        top: 0;
        width: ${width * pixel}px;
        height: ${height * pixel}px;
        -webkit-transform: scale( ${scale}, ${scale});
        -webkit-transform-origin: 0% 0%;
        transform: scale( ${scale}, ${scale});
        transform-origin: 0% 0%;
      `;
      holder.appendChild(touchCvs);
    } else {
      const touchImg = document.createElement('img');
      touchImg.style.cssText = dataCvs.style.cssText = `
        position:absolute;
        display: none;
        left: 0;
        top: 0;
        width: ${width}px;
        height: ${height}px;
      `;
      holder.appendChild(touchImg);
      this.touchImg = touchImg;
    }


    // init norecord
    const norecord = this.norecord = document.createElement('div');
    norecord.style.cssText = `
      position:absolute;
      left: 50%;
      top: 50%;
      margin-left: -50px;
      margin-top: -10px;
      width: 100px;
      height: 20px;
      line-height: 20px;
      background-color: #fff;
      color: rgb(153, 153, 153);
      z-index: 999;
      font-size: 12px;
      display: none;
      text-align: center;
    `;
    norecord.innerHTML = '未找到相关数据';
    holder.appendChild(norecord);

    // init loading
    const toast = this.toast = document.createElement('div');
    toast.style.cssText = `
      position:absolute;
      left: 50%;
      top: 50%;
      margin-left: -40px;
      margin-top: -10px;
      width: 80px;
      height: 20px;
      line-height: 20px;
      background-color: #fff;
      color: rgb(153, 153, 153);
      z-index: 999;
      display: none;
    `;
    toast.className = 'ui-border';

    const text = document.createElement('div');
    text.style.cssText = `
      width: 80px;
      height: 20px;
      line-height: 20px;
      text-align: center;
      font-size: 12px;
      background-color: #fff;
      color: rgb(153, 153, 153);
    `;
    text.innerHTML = '没有更多了';
    toast.appendChild(text);

    holder.appendChild(toast);

    this.dataCvs = dataCvs;
    this.dataCtx = dataCvs.getContext('2d');
    this.dataImg = dataImg;
    this.touchCvs = touchCvs;
    //this.touchImg = touchImg;
    this.touchCtx = touchCvs.getContext('2d');
    return this;
  }

  clearCvs() {
    const {x0, y0, x1, y1} = this.bbox;

    brush.clear({
      ctx: this.dataCtx,
      x0,
      y0,
      x1,
      y1
    });

    brush.rect({
      ctx: this.dataCtx,
      rect: {
        x0,
        y0,
        x1,
        y1
      },
      options: {
        color: '#fff'
      }
    });
  }

  toDataImg() {
    this.dataImg.style.display = 'block';
    this.dataImg.src = this.dataCvs.toDataURL('image/png').replace('image/png', 'image/octet-stream');

    this.clearCvs();


    /*
     ctx,
     rect: {
     x0,
     y0,
     x1,
     y1
     },
     options: {
     color = dafault.font.color
     }}) {

     */

  }

  toTouchImg() {
    if (config.lower_android) {
      this.touchImg.style.display = 'block';
      this.touchImg.src = this.touchCvs.toDataURL("image/png");
    }
  }

  clearTouch() {
    if (config.lower_android) {
      this.touchImg.style.display = 'none';

      const {x0, y0, x1, y1} = this.bbox;
      brush.clear({
        ctx: this.dataCtx,
        x0,
        y0,
        x1,
        y1
      });
    }
  }


  showToast(text, delay = 0, autohidden = true) {
    const hanlder = () => {
      this.toast.style.display = 'block';
      if (autohidden) {
        window.clearTimeout(this.toastclearid);
        this.toastclearid = window.setTimeout(() => {
          this.toast.style.display = 'none';
        }, 1500);
      }
    };

    this.toast.children[0].innerHTML = text;

    if (delay) {
      window.clearTimeout(this.toasttimerid);
      this.toasttimerid = window.setTimeout(() => {
        hanlder();
      }, delay);
    } else {
      hanlder();
    }

    return this;
  }

  drawCaption(caption) {
    this.labels = this.labels || [];
    Component.prototype.drawCaption.call(this, caption);
  }

  hideToast() {
    window.clearTimeout(this.toasttimerid);
    this.toast.style.display = 'none';
    return this;
  }

  showLoading(delay = 0) {
    return this.showToast('数据加载中', delay, false);
  }

  hideLoading() {
    return this.hideToast();
  }

  render() {
    throw new Error('overload me');
  }

  setData() {
    throw new Error('overload me');
  }

  destroy() {

  }
}

Object.assign(Chart.prototype, event);

Chart.dafault = {
  caption: {
    label: {
      margin: 2
    }
  }
};

export default Chart;
