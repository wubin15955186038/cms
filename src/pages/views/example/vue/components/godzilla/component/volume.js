import Component from '../core/component';
import brush from '../helper/brush';
import config from '../config';
import technique from '../helper/technique';
import tools from '../helper/tools';
import dials from '../helper/dials';

class Volume extends Component {

  constructor({holder, type, dataCtx, bbox, options} = {}) {
    super({holder, dataCtx, bbox,
      options: Object.assign({}, Component.dafault, Volume.dafault, options)});

    this.type = type;

    this.initialize();
  }

  setData(data) {
    //calc Data
    this.data = this.calcData(data);

    this.refresh();

    return this;
  }

  calcData(data) {
    //const field = this.getField();
    const tmp = [];
    const drawma5 = this.options.ma5;
    const drawma10 = this.options.ma10;
    const type = Volume.const.type;

    for (let i = 0, ii = data.length; i < ii; i++) {
      const item = data[i];
      if (item && item.visible) {
        const tmpItem = {
          index: item.index,
          time: item.time,
          date: item.date,
          //open: item.open || item.pclose,
          //close: item.close || item.now,
          volume: item.volume,
          volume_d: tools.numeric(item.volume),
          amount: item.amount,
          amount_d: tools.numeric(item.amount)
        };

        if (this.type === type.kline.volume || this.type === type.kline.amount) {
          tmpItem.open = item.open;
          tmpItem.close = item.close;
        } else {
          tmpItem.open = i + 1 == ii ? item.pclose : data[i + 1].now;
          tmpItem.close = item.now;
        }

        if (drawma5) {
          const volume_ma5 = technique.ma({index: item.index, period: 5, data, field: 'volume'});
          tmpItem.volume_ma5 = volume_ma5;
          //tmpItem.volume_ma5_d = volume_ma5 ? '--' : tools.numeric(volume_ma5);

          const amount_ma5 = technique.ma({index: item.index, period: 5, data, field: 'amount'});
          tmpItem.amount_ma5 = amount_ma5;
          //tmpItem.amount_ma5_d = amount_ma5 ? '--' : tools.numeric(amount_ma5);
        }

        if (drawma10) {
          const volume_ma10 = technique.ma({index: item.index, period: 10, data, field: 'volume'});
          tmpItem.volume_ma10 = volume_ma10;
          //tmpItem.volume_ma10_d = volume_ma10 ? '--' : tools.numeric(volume_ma10);

          const amount_ma10 = technique.ma({index: item.index, period: 10, data, field: 'amount'});
          tmpItem.amount_ma10 = amount_ma10;
          //tmpItem.amount_ma10_d = amount_ma10 ? '--' : tools.numeric(amount_ma10);
        }

        tmp.push(tmpItem);
      }
    }

    return tmp;
  }

  calcYAxis() {
    const data = this.data;
    const field = this.getField();
    let max = ((data) => {
      if (!data || !data.length) {
        return void 0;
      }
      return Math.max(...data.map((item) => item[field] || 0));
    }).call(this, data) || 0;

    const yaxis = [{value: 0, label: void 0}, {value: max || 1, label: tools.numeric(field == 'volume' ? max / 100 : max)}];
    yaxis.max = max || 1;
    yaxis.min = 0;

    this.yaxis = yaxis;

  }

  getField() {
    const type = this.type;
    if (type === Volume.const.type.kline.volume || type === Volume.const.type.timeshare.volume) {
      return 'volume';
    } else {
      return 'amount';
    }
  }

  drawData() {

    const xaxis = this.xaxis;
    const {x0, y0, x1, y1} = this.bbox;
    const data = this.data;
    const field = this.getField();
    const rise = config.chart.trend.color.rise;
    const down = config.chart.trend.color.down;
    const ma5s = [];
    const ma10s = [];
    const drawma5 = this.options.ma5;
    const drawma10 = this.options.ma10;
    const thickness = dials.fit(
      this.type === Volume.const.type.timeshare.volume ||
      this.type === Volume.const.type.timeshare.amount ?
        xaxis.length : xaxis.max - xaxis.min, x1 - x0) || 1;

    //for (const item of data) {  //{index, volume, open, close}
    for (let i = 0, ii = data.length; i < ii; i++) {
      const item = data[i];
      const x = this.cx(item.index);
      const color = item.open <= item.close ? rise : down;

      if (thickness === 1) {
        brush.line({
          ctx: this.dataCtx,
          lines: [
            [{x, y: this.cy(0)}, {x, y: this.cy(item[field])}]
          ],
          options: {
            color,
            thickness: 1
          }
        });
      } else {
        brush.rect({
          ctx: this.dataCtx,
          rect: {
            x0: x - thickness / 2,
            y0: this.cy(0),
            x1: x + thickness / 2,
            y1: this.cy(item[field])
          },
          options: {
            color
          }
        });
      }

      //m5
      const ma5 = item[field + '_ma5'];
      if (drawma5 && typeof ma5 !== 'undefined') {
        ma5s.push({
          x,
          y: this.cy(ma5)
        });
      }

      //m10
      const ma10 = item[field + '_ma10'];
      if (drawma10 && typeof ma10 !== 'undefined') {
        ma10s.push({
          x,
          y: this.cy(ma10)
        });
      }

      item.ma5 = ma5;
      item.ma5_d = ma5 ? tools.numeric(ma5) : '--';

      item.ma10 = ma10;
      item.ma10_d = ma10 ? tools.numeric(ma10) : '--';
    }

    //m5
    if (drawma5) {
      brush.line({
        ctx: this.dataCtx,
        lines: [
          ma5s
        ],
        options: {
          color: '#1083FF',
          thickness: this.options.ma.line.thickness
        }
      });
    }

    //m10
    if (drawma10) {
      brush.line({
        ctx: this.dataCtx,
        lines: [
          ma10s
        ],
        options: {
          color: '#E08840',
          thickness: this.options.ma.line.thickness
        }
      });
    }

  }

  initialize() {
    this.drawBorder();

    //draw ma
    this.drawJar();

    return this;
  }

  setType(type) {
    this.type = type;
  }

  getType() {
    return this.getField();
  }

  refresh() {
    this.clear();

    this.drawBorder();

    //draw ma
    this.drawJar();

    //calc yaxis
    this.calcYAxis();

    this.drawCaption(Volume.const.caption[this.type]);

    this.drawHLine();

    //draw y label
    this.drawYLabel();

    this.drawData();
  }

  drawJar() {
    if (!this.options.ma5 || !this.options.ma10) {
      return;
    }

    const {x0, y0, x1, y1} = this.bbox;
    const margin = this.options.caption.label.margin;

    let jar = brush.label({
      holder: this.holder,
      text: '',
      options: {
        x: x0 + 60,
        y: y0 + margin,
        width: 200,
        size: 12,
        align: 'left',
        zIndex: 0,
        margin: {
          left: 0,
          top: 0
        }
      }
    });
    this.labels.push(jar);

    let cssText = 'display:inline-block;color: $color;margin-right: 6px;';

    let ma5 = document.createElement('span');
    ma5.innerHTML = 'M5';
    ma5.style.cssText = cssText.replace('$color', this.options.ma.color.ma5);
    jar.appendChild(ma5);

    let ma10 = document.createElement('span');
    ma10.innerHTML = 'M10';
    ma10.style.cssText = cssText.replace('$color', this.options.ma.color.ma10);
    jar.appendChild(ma10);

    jar.ma5 = ma5;
    jar.ma10 = ma10;

    this.jar = jar;
  }

  linefocus(index) {

    const item = this.data[index - this.data[0].index];
    const jar = this.jar;
    if (!jar) {
      return;
    }

    //jar.style.display = 'block';
    jar.ma5.innerHTML = `M5: ${item.ma5_d}`;
    jar.ma10.innerHTML = `M10: ${item.ma10_d}`;
  }

  lineend() {
    const jar = this.jar;
    if (!jar) {
      return;
    }

    //jar.style.display = 'block';
    jar.ma5.innerHTML = `M5`;
    jar.ma10.innerHTML = `M10`;
  }

}

Volume.const = {
  type: {
    kline: {
      volume: 'kline_volume',
      amount: 'kline_amount'
    },
    timeshare: {
      volume: 'timeshare_volume',
      amount: 'timeshare_amount'
    }
  },
  caption: {
    'kline_volume': '成交量',
    'kline_amount': '成交额',
    'timeshare_volume': '分时量',
    'timeshare_amount': '分时额'
  }
};

export default Volume;
