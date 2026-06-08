import Component from '../core/component';
import dials from '../helper/dials';
import config from '../config';
import brush from '../helper/brush';

class MACD extends Component {
  constructor({holder, dataCtx, bbox, options}) {
    super({holder, dataCtx, bbox,
      options: Object.assign({}, Component.dafault, MACD.dafault, options)});
  }

  setData(data) {
    this.data = this.calcData(data);

    this.clear();

    this.drawCaption('MACD');

    this.drawBorder();

    this.calcYAxis();

    this.drawHLine();

    this.drawYLabel();

    this.drawJar([
      {name: 'macd', label: 'MACD', visible: false},
      {name: 'diff', label: 'DIFF', color: this.options.diff.color},
      {name: 'dea', label: 'DEA', color: this.options.dea.color}
    ]);

    this.drawData();
  }

  linestart() {

  }

  linefocus(index, x) {
    const item = this.data[index - this.data[0].index];

    this.updateJar([
      {name: 'macd', label: 'MACD: ' + item.macd_d, color: item.macd_c, visible: true},
      {name: 'diff', label: 'DIFF: ' + item.diff_d},
      {name: 'dea', label: 'DEA: ' + item.dea_d}
    ]);
  }

  lineend() {
    this.updateJar([
      {name: 'macd', label: 'MACD', visible: false},
      {name: 'diff', label: 'DIFF'},
      {name: 'dea', label: 'DEA'}
    ]);
  }

  drawData() {
    const data = this.data;
    const xaxis = this.xaxis;
    const {x0, y0, x1, y1} = this.bbox;
    const thickness = Math.ceil((dials.fit(xaxis.max - xaxis.min, x1 - x0) || 1) / 3);

    //macd
    const diffs = [];
    const deas = [];
    const rise = config.chart.trend.color.rise;
    const down = config.chart.trend.color.down;
    for (let i = 0, ii = data.length; i < ii; i++) {
      const item = data[i];
      if (!item) {
        continue;
      }

      const macd = item.macd;
      const x = this.cx(item.index);
      const color = macd >= 0 ? rise : down;

      if (thickness === 1) {
        brush.line({
          ctx: this.dataCtx,
          lines: [
            [{x, y: this.cy(0)}, {x, y: this.cy(macd)}]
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
            y1: this.cy(macd)
          },
          options: {
            color
          }
        });
      }

      /*
      brush.rect({
        ctx: this.dataCtx,
        rect: {
          x0: x - thickness / 2,
          y0: this.cy(0),
          x1: x + thickness / 2,
          y1: this.cy(macd)
        },
        options: {
          color
        }
      });
      */

      diffs.push({
        x,
        y: this.cy(item.diff)
      });

      deas.push({
        x,
        y: this.cy(item.dea)
      });
    }

    //draw diff
    brush.line({
      ctx: this.dataCtx,
      lines: [
        diffs
      ],
      options: {
        color: this.options.diff.color,
        thickness: this.options.line.thickness
      }
    });

    //draw dea
    brush.line({
      ctx: this.dataCtx,
      lines: [
        deas
      ],
      options: {
        color: this.options.dea.color,
        thickness: this.options.line.thickness
      }
    });

  }

  calcYAxis() {
    const data = this.data;
    const values = [];
    for (const item of data) {
      values.push(item.diff || 0, item.dea || 0, item.macd || 0);
    }
    const max = Math.max(...values);
    const min = Math.min(...values);
    let yaxis = null;

    //{value: 0, label: void 0}, {value: max, label: tools.numeric(max)}

    if (max < 0) {
      yaxis = [
        {value: min, label: min.toFixed(2)},
        {value: 0, label: '0'}
      ];
      yaxis.min = min;
      yaxis.max = 0;
    } else if (min > 0) {
      yaxis = [
        {value: 0, label: '0'},
        {value: max, label: max.toFixed(2)}
      ];
      yaxis.min = 0;
      yaxis.max = max;
    } else {
      yaxis = [
        {value: min, label: min.toFixed(2)},
        {value: 0, label: '0'},
        {value: max, label: max.toFixed(2)}
      ];
      yaxis.min = min;
      yaxis.max = max;
    }

    this.yaxis = yaxis;

  }

  calcData(data) {
    //copy
    const tmp = data.map(({index, close, visible}) => {
      return {index, close, visible}
    });

    //calc
    const rst = [];
    const crise = config.chart.trend.color.rise;
    const cdown = config.chart.trend.color.down;
    const cunchange = config.chart.trend.color.unchange;

    for (let ii = tmp.length - 1, i = ii; i >= 0; i--) {
      let item = tmp[i];
      if (!item) {
        continue;
      }

      let close = item.close;
      let ema12 = 0;
      let ema26 = 0;
      let diff = 0;
      let dea = 0;
      let macd = 0;

      if (i !== ii) {
        let prev = tmp[i + 1];
        ema12 = prev.ema12 * 11 / 13 + close * 2 / 13;
        ema26 = prev.ema26 * 25 / 27 + close * 2 / 27;
        diff = ema12 - ema26;
        dea = prev.dea * 8 / 10 + diff * 2 / 10;
        macd = 2 * (diff - dea);
      }

      item.ema12 = ema12;
      item.ema26 = ema26;
      item.diff = diff;
      item.diff_d = diff > 0 ? '+' + diff.toFixed(2) : diff.toFixed(2);
      item.dea = dea;
      item.dea_d = dea > 0 ? '+' + dea.toFixed(2) : dea.toFixed(2);
      item.macd = macd;
      item.macd_d = macd > 0 ? '+' + macd.toFixed(2) : macd.toFixed(2);
      item.macd_c = Math.abs(macd) < 0.0001 ? cunchange : macd > 0 ? crise : cdown;

      if (item.visible) {
        rst.push(item);
      }
    }

    rst.reverse();

    return rst;
  }

  render() {
    return this;
  }
}

MACD.dafault = {
  diff: {
    color: '#387FED'
  },
  dea: {
    color: '#E08840'
  },
  line: {
    thickness: 1.2
  }
};

export default MACD;
