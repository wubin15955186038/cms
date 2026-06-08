import Chart from '../core/chart';
import Price from '../component/price';
import XLabel from '../component/xlabel';
import Volume from '../component/volume';
import Gesture from '../component/gesture';
import _ from '../helper/tools';
import event from '../helper/event';

class Timeseries extends Chart {
  constructor({el, options}) {
    super({el, options: Object.assign({}, Timeseries.dafault, options)});
  }
  render() {
    const {x0, y0, x1, y1} = this.bbox;
    const height = this.options.xaxis.label.height;
    const ratios = [.7, .3];
    let tradingTime;
    if (this.options.market == 'ggt') {
      tradingTime = {
        morningStart: '09:30',
        morningEnd: '12:00',
        afternoonStart: '13:00',
        afternoonEnd: '16:10'
      };
    } else if (this.options.market == 'shgt' || this.options.market == 'szgt') {
      tradingTime = {
        morningStart: '09:30',
        morningEnd: '12:00',
        afternoonStart: '13:00',
        afternoonEnd: '16:10'
      };
    }else {
      tradingTime = {
        morningStart: '09:30',
        morningEnd: '11:30',
        afternoonStart: '13:00',
        afternoonEnd: '15:00'
      };
    }
    this.options.xaxis.tradingTime = tradingTime;
    this.options.xaxis.total = this.transform(tradingTime.morningEnd) + this.transform(tradingTime.afternoonEnd)
      - this.transform(tradingTime.morningStart) - this.transform(tradingTime.afternoonStart) + 2;

    const xaxis = this.xaxis = this.calcXAxis();
    this.price = new Price({
      holder: this.holder,
      dataCtx: this.dataCtx,
      touchCtx: this.touchCtx,
      bbox: {
        x0,
        y0,
        x1,
        y1: y1 * ratios[0] - height / 2
      },
      options: {
        drawAvg: this.options.avg
      }
    }).setXAxis(xaxis).drawVLine();

    this.xlabel = new XLabel({
      holder: this.holder,
      dataCtx: this.dataCtx,
      bbox: {
        x0,
        y0: y1 * ratios[0] - height / 2,
        x1,
        y1: y1 * ratios[0] + height / 2
      }
    }).setXAxis(xaxis).drawXAxis();

    this.volume = new Volume({
      holder: this.holder,
      dataCtx: this.dataCtx,
      type: Volume.const.type.timeshare.volume,
      bbox: {
        x0,
        y0: y1 * ratios[0] + height / 2,
        x1,
        y1: y1 * (ratios[0] + ratios[1])
      }
    }).setXAxis(xaxis);

    this.gesture = new Gesture({
      holder: this.holder,
      dataCtx: this.dataCtx,
      touchCtx: this.touchCtx,
      bbox: {
        x0,
        y0,
        x1,
        y1
      },
      options: {
        bboxs: [this.price.bbox, {x0, y0: y1 * ratios[0] + height / 2, x1, y1}]
      }
    }).setXAxis(xaxis)
      .on('linestart', this.linestart.bind(this))
      .on('linefocus', this.linefocus.bind(this))
      .on('lineend', this.lineend.bind(this));

    //.ontouchstart(() => {
    //  this.touchstartback && this.touchstartback();
    //}).ontouchfocus((index, x) => {
    //  this.price.touchfocus(index, x);
    //  this.xlabel.touchfocus(index, x);
    //  this.touchfocusback && this.touchfocusback(this.data[index]);
    //}).ontouchend(() => {
    //  this.price.touchend();
    //  this.xlabel.touchend();
    //  this.touchendback && this.touchendback();
    //});
  }

  linestart() {

    this.trigger('linestart');
  }

  linefocus(index, x) {
    this.xlabel.linefocus(index, x);
    this.price.linefocus(index, x);
    this.toTouchImg();

    _.delay(() => {
      this.trigger('linefocus', this.data[index]);
    });
  }

  lineend() {
    _.delay(() => {

      this.xlabel.lineend();
      this.price.lineend();
      this.clearTouch();

      this.lineinfo = null;
      this.trigger('lineend');
    });
  }

  setData(data) {
    data = this.data = this.formatData(data);
    this.price.setData(data);
    this.xlabel.setData(data);
    this.volume.setData(data);
    this.gesture.setData(data);
    this.toDataImg();
    return this;
  }

  transform(time) {
    const splitIndex = time.indexOf(':');
    const hour = time.substring(0, splitIndex) - 0;
    const minute = time.substring(splitIndex + 1) - 0;
    const value  = hour * 60 + minute;
    return value;
  }

  formatData(data) {
    const tmp = [];
    for (let i = 0, ii = this.options.xaxis.total; i < ii; i++) {
      tmp[i] = ({
        index: i,
        visible: false
      });
    }

    const total = this.options.xaxis.total;

    // const transform = function (time) {
    //
    // };

    const price_base = data.price_base - 0;
    const pclose = data.pclose - 0;
    const tradingTime = this.options.xaxis.tradingTime;
    const morningStart = this.transform(tradingTime.morningStart);
    const morningEnd = this.transform(tradingTime.morningEnd);
    const afternoonStart = this.transform(tradingTime.afternoonStart);
    const afternoonEnd = this.transform(tradingTime.afternoonEnd);


    // if (market == 'ggt') {
    //   morningStart = this.transform('09:30');
    //   morningEnd = this.transform('11:30');
    //   afternoonStart = this.transform('13:00');
    //   afternoonEnd = this.transform('15:00');
    // } else {
    //   morningStart = this.transform('09:30');
    //   morningEnd = this.transform('12:00');
    //   afternoonStart = this.transform('13:00');
    //   afternoonEnd = this.transform('16:00');
    // }

    // const morningStart = transform('09:30');
    // const morningEnd = transform('11:30');
    // const afternoonStart = transform('13:00');
    // const afternoonEnd = transform('15:00');
    for (let i = 0, ii = data.length; i < ii; i++) {
      const item = data[i];
      //const time = item.time + '';
      //item.time = time.substring(8, 10) + ':' + time.substring(10, 12)

      let value = this.transform(item.time);
      let index = -1;
      if (value >= morningStart && value <= morningEnd + 10) { //morning
        if (value >= morningEnd) {
          value = morningEnd;
        }
        index = total - 1 - (value - morningStart);
      }
      if (value >= afternoonStart && value <= afternoonEnd + 10) { //morning
        if (value >= afternoonEnd) {
          value = afternoonEnd;
        }
        index = total - 2 - (value - afternoonStart + morningEnd - morningStart);
      }

      tmp[index] = {
        index: tmp[index].index,
        time: item.time,
        time_d: item.time,
        now: item.price,
        pclose: item.pclose,
        volume: item.volume,
        avg: item.avg,
        amount: item.amount,
        visible: true,
        price_base
      };
    }

    const min = (() => {
      for (let i = 0, ii = total; i < ii; i++) {
        if (tmp[i].visible) {
          return i;
        }
      }
      return -1;
    }).call(this);
    if (min >= 0) {
      for (let i = min, ii = total; i < ii; i++) {
        if (!tmp[i].visible) {
          tmp[i].visible = true;
        }
      }
    }

    tmp.pclose = pclose;
    tmp.price_base = data.price_base;

    return tmp;
  }

  calcXAxis() {
    const xaxis = [];
    const total = this.options.xaxis.total;
    //const map = new Map([
    //  [0, {label: '15:00', align: 'right'}],
    //  [Math.ceil(total / 2), {label: '13:00', align: 'center'}],
    //  [total - 1, {label: '09:00', align: 'left'}]
    //]);
    const tradingTime = this.options.xaxis.tradingTime;
    const map = {};
    map['0'] = {label: tradingTime.afternoonEnd, align: 'right'};
    map[this.transform(tradingTime.afternoonEnd) - this.transform(tradingTime.afternoonStart) + 1 + ''] = {label: tradingTime.morningEnd, align: 'center'};
    map[total - 1 + ''] = {label: tradingTime.morningStart, align: 'left'};

    /*
    map['0'] = {label: '15:00', align: 'right'};
    map[Math.ceil(total / 2) + ''] = {label: '11:30', align: 'center'};
    map[total - 1 + ''] = {label: '09:30', align: 'left'};
    */

    for (let i = 0, ii = total; i < ii; i++) {
      const obj = map[i + ''] || {};
      xaxis.push({
        value: i,
        label: obj.label,
        align: obj.align
      });
    }

    xaxis.max = total - 1;
    xaxis.min = 0;

    return xaxis;
  }

}

Timeseries.dafault = {
  xaxis: {
    label: {
      height: 20
    },
    total: 242, 
    tradingTime: {
      morningStart: '09:30',
      morningEnd: '11:30',
      afternoonStart: '13:00',
      afternoonEnd: '15:00' 
    }
  }
};

/*
 morningStart = transform('09:30');
 morningEnd = transform('11:30');
 afternoonStart = transform('13:00');
 afternoonEnd = transform('15:00');
 */

export default Timeseries;
