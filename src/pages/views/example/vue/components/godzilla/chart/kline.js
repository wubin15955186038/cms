import Chart from '../core/chart';
import Candle from '../component/candle';
import Volume from '../component/volume';
import Gesture from '../component/gesture';
import XLabel from '../component/xlabel';
import Technique from '../component/technique';
import _ from '../helper/tools';

//const requestAnimationFrame = window.requestAnimationFrame	||
//  window.webkitRequestAnimationFrame ||
//  window.mozRequestAnimationFrame	||
//  window.oRequestAnimationFrame ||
//  window.msRequestAnimationFrame ||
//  function (callback) {
//    window.setTimeout(callback, 1000 / 60)
//  };

class KLine extends Chart {
  constructor({el, options}) {
    super({el, options: Object.assign({}, KLine.dafault, options)});
  }
  render() {
    const {x0, y0, x1, y1} = this.bbox;
    const height = this.options.xaxis.label.height;
    const ratios = [.46, .27, .27];

    this.candle = new Candle({
      holder: this.holder,
      dataCtx: this.dataCtx,
      touchCtx: this.touchCtx,
      bbox: {
        x0,
        y0,
        x1,
        y1: y1 * ratios[0] - height / 2
      }
    });

    this.xlabel = new XLabel({
      holder: this.holder,
      dataCtx: this.dataCtx,
      touchCtx: this.touchCtx,
      bbox: {
        x0,
        y0: y1 * ratios[0] - height / 2,
        x1,
        y1: y1 * ratios[0] + height / 2
      }
      //options: {
      //  mlabel: {
      //    width: KLine.const.type[this.type].width
      //  }
      //}
    });

    this.volume = new Volume({
      holder: this.holder,
      dataCtx: this.dataCtx,
      //type: Volume.const.type.kline.volume,
      bbox: {
        x0,
        y0: y1 * ratios[0] + height / 2,
        x1,
        y1: y1 * (ratios[0] + ratios[1]) - 3
      },
      options: {
        ma5: true,
        ma10: true
      }
    });

    this.technique = new Technique({
      holder: this.holder,
      dataCtx: this.dataCtx,
      bbox: {
        x0,
        y0: y1 * (ratios[0] + ratios[1]) + 3,
        x1,
        y1
      }
    });

    this.gesture = new Gesture({
      holder: this.holder,
      dataCtx: this.dataCtx,
      touchCvs: this.touchCvs,
      touchCtx: this.touchCtx,
      bbox: {
        x0,
        y0,
        x1,
        y1
      },
      options: {
        bboxs: [this.candle.bbox, {x0, y0: y1 * ratios[0] + height / 2, x1, y1}],
        dragbbox: this.candle.bbox
      }
    }).on('linestart', this.linestart.bind(this))
      .on('linefocus', this.linefocus.bind(this))
      .on('lineend', this.lineend.bind(this))
      .on('dragstart', this.dragstart.bind(this))
      .on('dragging', this.dragging.bind(this))
      .on('dragend', this.dragend.bind(this))
      .on('zoomstart', this.zoomstart.bind(this))
      .on('zooming', this.zooming.bind(this))
      .on('zoomend', this.zoomend.bind(this));

    //window.setTimeout(() => {
    //  this.refreshData();
    //}, 10);
  }

  zoomstart() {
    console.log('zoomstart');
  }

  zooming(ratio) {
    const distribution = this.distribution;
    let {first, last, total, quotes} = distribution;
    const middle = Math.floor((first + last) / 2);
    const div = Math.floor(Math.floor(((last - first) || 1) * ratio) / 2) * 2;

    let tfirst = middle - div / 2;
    tfirst = first == tfirst && ratio > 1 ? tfirst - 1 : tfirst;

    let tlast = middle + div / 2;
    tlast = last == tlast && ratio > 1 ? tlast + 1 : tlast;

    //if (ratio < 1) {
    //  debugger;
    //}

    if (ratio < 1) {
      if (first > 0 && tfirst < 0) {
        first = 0;
      }
    }

    if (first == 0) {
      tlast -= tfirst;
      tfirst = 0;

      //if (tfirst < 0) {
      //  tlast += Math.abs(tfirst);
      //  tfirst = 0;
      //} else {
      //  tlast -= Math.abs(tfirst);
      //  tfirst = 0;
      //}
    }



    if (tfirst == first && tlast == last) {
      return;
    }

    distribution.first = tfirst;
    distribution.last = tlast;

    const data = JSON.parse(window.sessionStorage.getItem(KLine.const.storage));

    if (!distribution.done) {
      if (distribution.last > data.length - this.options.xaxis.bar.extra) { //request more
        this._data = data;
        this.gesture.disable();
        this.showLoading(0);
        this.trigger('requestdata', this.type, this.direction, distribution.quotes = Math.floor(distribution.quotes * 2 * ratio));
      } else {
        this._data = null;
        this.setData(data);
      }
    } else {
      this._data = null;
      this.setData(data);
    }

    //this.setData(this.data);
  }

  zoomend() {
    console.log('zoomend');
  }

  dragstart() {
    try {
      this.distribution._first = this.distribution.first;
      this.distribution._last = this.distribution.last;
    } catch (ex) {
      window.logger.error('KLINE::dragstart>>>>>' + JSON.stringify(ex));
    }
  }

  dragging(offset) {
    try {
      const data = JSON.parse(window.sessionStorage.getItem(KLine.const.storage));
      const distribution = this.distribution;

      //const {_first, _last, total, quotes} = this.distribution;
      distribution.first = distribution._first + offset;
      distribution.last = distribution._last + offset;

      if (!distribution.done) {
        if (distribution.last + offset > data.length - this.options.xaxis.bar.extra) { //request more
          this._data = data;
          this.gesture.disable();
          this.showLoading(0);
          this.trigger('requestdata', this.type, this.direction, distribution.quotes = distribution.quotes * 2);
        } else {
          this._data = null;
          this.setData(data);
        }
      } else {
        this._data = null;
        this.setData(data);
      }

    } catch (ex) {
      window.logger.error('KLINE::dragging>>>>>' + JSON.stringify(ex));
    }


    /**
    const {first, last, total, quotes} = this.distribution;

    this.distribution.offset = offset;

    if (last + offset > total - this.options.xaxis.bar.extra) { //request more
      if (total == quotes) {
        this.gesture.disable();
        this.showLoading(0);
        this.trigger('requestdata', this.type, this.distribution.quotes = quotes * 2);
      } else {
        //debugger;
        if (last + offset >= total - 1) {
          this.showToast('没有更多了');
        } else {
          this.hideToast();
        }

        this.setData(this.data);
      }
    } else {
      if (first + offset <= 0) { // || last + offset > total - 1
        debugger;
        this.showToast('没有更多了');
      } else {
        this.hideToast();
      }
      this.setData(this.data);
    }
     */
  }



  dragend() {
    try {
      const distribution = this.distribution;
      const {first, last, offset} = distribution;
      distribution.first = first + offset;
      distribution.last = last + offset;
      distribution.offset = 0;
    } catch (ex) {
      window.logger.error('KLINE::dragend>>>>>' + JSON.stringify(ex));
    }
  }

  linestart() {
    //this.data = JSON.parse(window.sessionStorage.getItem(KLine.const.storage));
    this.trigger('linestart');
  }

  linefocus(index, x) {

    this.xlabel.linefocus(index, x);
    this.candle.linefocus(index, x);
    this.toTouchImg();

    _.delay(() => {
      this.volume.linefocus(index, x);
    });

    _.delay(() => {
      this.technique.linefocus(index, x);
    });

    _.delay(() => {
      this.trigger('linefocus', this.data[index]);
    });
  }

  lineend() {
    _.delay(() => {
      this.candle.lineend();
      this.xlabel.lineend();
      this.volume.lineend();
      this.technique.lineend();
      this.clearTouch();

      //this.data = null;

      this.trigger('lineend');

      this.setData(this.data);
    });
  }

  refreshData() {
    const type = this.type;
    const {quotes} = this.distribution;
    window.setTimeout(() => {
      this.trigger('requestdata', this.type, this.direction, quotes);
    }, 10);
    return this;
  }

  calcDistribution() {
    const {x0, y0, x1, y1} = this.bbox;
    const first = 0;
    const last = first + Math.ceil((x1 - x0) / (this.options.xaxis.bar.thickness * 1.3)) - 1;
    const quotes = Math.floor((last - first + 1) * 1.5) + this.options.xaxis.bar.extra;

    this.distribution = {
      first: first,
      last: last,
      quotes: quotes,
      offset: 0
    };
  }

  setAreaType(area, type) {

    this.gesture.clear();

    if (area === 'candle') {
      this.type = type;
      this.candle.setType(type);
      this.calcDistribution();
    } else if (area === 'direction') {
      this.direction = type;
      this.candle.setDirection(type);
      //this.calcDistribution();
    } else if (area === 'volume') {
      this.volume.setType('kline_' + type);
    } else if (area === 'technique') {
      this.technique.setType(type);
    }

    return this;
  }

  getAreaType(area) {
    if (area === 'candle') {
      return this.candle.getType();
    } else if (area === 'direction') {
      return this.candle.getDirection();
    } else if (area === 'volume') {
      return this.volume.getType();
    } else if (area === 'technique') {
      return this.technique.getType();
    }
  }

  refreshArea(area) {
    this[area].refresh();

    this.toDataImg();

    return this;
  }

  refresh() {
    this.setData(this.data);
  }

  setData(data) {

    this.price_base = data.price_base || this.price_base;

    this.gesture.enable();

    const tasks = this.tasks = this.tasks || [];

    if (this._data && this._data.length == data.length) {
      this.distribution.done = true;
    }

    window.sessionStorage.setItem(KLine.const.storage, JSON.stringify(data));

    if (this.gesture.lining) {
      this.data = this.formatData(data);
    } else {
      const task = () => {
        try {
          data = this.data = this.formatData(data);

          this.xaxis = this.calcXAxis(data);

          this.xlabel.clear().setXAxis(this.xaxis).setData(data).drawXAxis();

          this.candle.clear().setXAxis(this.xaxis).setData(data);

          this.volume.clear().setXAxis(this.xaxis).setData(data);

          this.technique.clear().setXAxis(this.xaxis).setData(data);

          this.gesture.clear().setXAxis(this.xaxis).setData(data);

          this.toDataImg();
        } catch (ex) {
          window.logger.error('KLINE::SETDATA>>>>>' + JSON.stringify(ex));
        }
      };
      tasks.push(task);

      window.setTimeout(() => {
        this.runTask();
      }, 10);
    }

    return this;
  }

  runTask() {
    const tasks = this.tasks || [];
    const task = tasks[tasks.length - 1];
    task && task();
    this.tasks = [];
    return this;
  }

  formatData(data) {
    const {first, last, offset, quotes} = this.distribution;
    const tfirst = first + offset;
    const tlast = last + offset;

    //const total = this.options.xaxis.total;
    const tmp = [];
    //const date = _.date;
    const format = KLine.const.type[this.type].short;
    const price_base = data.price_base || this.price_base;

    for (let i = 0, ii = data.length; i < ii; i++) {
      const item = data[i];
      item.price_base = price_base;
      if (!item) {
        continue;
      }
      item.index = i;
      const time = item.time;
      item.date = new Date(item.time);
      item.time_d = _.format(item.date, format);
      item.visible = i >= tfirst && i <= tlast; //i <= total - 1;
      

      if (i <= tlast + this.options.xaxis.bar.extra * 2) {
        tmp[i] = item;
      }
    }

    tmp.price_base = price_base;

    //this.distribution.first = tfirst;
    //this.distribution.last = Math.min(tlast, data.length - 1);

    this.distribution.total = data.length;

    return tmp;//data.slice(tfirst, tlast + this.options.xaxis.bar.extra);
  }

  calcXAxis(data) {
    const {first, last, offset} = this.distribution;
    const tfirst = first + offset;
    const tlast = last + offset;

    //const total = this.options.xaxis.total;
    const xaxis = [];
    //const first = 0;
    //const last = data.length < total ? data.length - 1: total - 1;
    const format = KLine.const.type[this.type].format;
    const min = Math.max(0, tfirst);
    const max = Math.min(data.length - 1, tlast);
    if (tlast <= data.length - 1) {

      if (tfirst < 0) {
        xaxis.push({
          value: tfirst,
          label: '',
          align: 'right',
          line: false
        });

        xaxis.push({
          value: min,
          label: _.format(data[min].date, format),
          align: 'center',
          line: false
        });
      } else {
        xaxis.push({
          value: min,
          label: _.format(data[min].date, format),
          align: min == max ? 'center' : 'right',
          line: false
        });
      }

      if (min != max) { //only one column
        xaxis.push({
          value: max,
          label: _.format(data[max].date, format),
          align: 'left',
          line: false
        });
      }

      xaxis.min = tfirst - 0.75;
      xaxis.max = tlast + 0.75;
    } else {
      if (tfirst >= 0) {
        xaxis.push({
          value: tfirst,
          label: _.format(data[tfirst].date, format),
          align: min == max ? 'center' : 'right',
          line: false
        });

        if (min != max) {
          xaxis.push({
            value: max,
            label: _.format(data[max].date, format),
            align: 'left',
            line: false
          });
        }

        xaxis.min = tfirst - 0.75;
        xaxis.max = tlast + 0.75;
      } else {
        const div = tlast - (data.length - 1);

        xaxis.push({
          value: tfirst - div,
          label: '',
          align: 'right',
          line: false
        });

        xaxis.push({
          value: min,
          label: _.format(data[min].date, format),
          align: 'center',
          line: false
        });

        if (min != max) {
          xaxis.push({
            value: max,
            label: _.format(data[max].date, format),
            align: 'left',
            line: false
          });
        }

        xaxis.min = tfirst - div - 0.75;
        xaxis.max = tlast + 0.75;
      }


    }

    return xaxis;
  }
}

KLine.dafault = {
  xaxis: {
    label: {
      height: 20
    },
    bar: {
      extra: 60,
      thickness: 5
    }
  }
};

//KX_1MIN  	= 1;    //01分钟数据
//KX_5MIN  	= 2;    //05分钟数据
//KX_10MIN 	= 3;    //10分钟数据
//KX_15MIN 	= 4;    //15分钟数据
//KX_30MIN 	= 5;    //30分钟数据
//KX_60MIN 	= 6;    //60分钟数据
//KX_DAY   	= 7;    //日K线数据
//KX_WEEK     = 8;    //周K线数据
//KX_MONTH    = 9;    //月K线数据
//KX_03MNT 	= 10;   //季K线数据
//KX_06MNT 	= 11;   //半年K线数据
//KX_12MNT 	= 12;   //年K线数据

KLine.const = {
  storage: 'SNI_KLINE_DATA',
  type: {
    1: {
      name: '1分',
      format: 'MM-dd hh:mm',
      short: 'MM-dd hh:mm',
      width: '60'
    },
    2: {
      name: '5分',
      format: 'MM-dd hh:mm',
      short: 'MM-dd hh:mm',
      width: '60'
    },
    3: {
      name: '10分',
      format: 'MM-dd hh:mm',
      short: 'MM-dd hh:mm',
      width: '60'
    },
    4: {
      name: '15分',
      format: 'MM-dd hh:mm',
      short: 'MM-dd hh:mm',
      width: '60'
    },
    5: {
      name: '30分',
      format: 'MM-dd hh:mm',
      short: 'MM-dd hh:mm',
      width: '60'
    },
    6: {
      name: '60分',
      format: 'MM-dd hh:mm',
      short: 'MM-dd hh:mm',
      width: '60'
    },
    7: {
      name: '日K',
      format: 'yyyy-MM-dd',
      short: 'MM-dd',
      width: '40'
    },
    8: {
      name: '周K',
      format: 'yyyy-MM-dd',
      short: 'MM-dd',
      width: '40'
    },
    9: {
      name: '月K',
      format: 'yyyy-MM-dd',
      short: 'yyyy-MM-dd',
      width: '60'
    },
    10: {
      name: '季度',
      format: 'yyyy-MM-dd',
      short: 'yyyy-MM-dd',
      width: '60'
    },
    11: {
      name: '半年',
      format: 'yyyy-MM-dd',
      short: 'yyyy-MM-dd',
      width: '60'
    },
    12: {
      name: '年度',
      format: 'yyyy-MM',
      short: 'yyyy-MM-dd',
      width: '60'
    }
  }
};

export default KLine;
