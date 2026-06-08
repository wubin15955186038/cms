import Component from '../core/component';
import dials from '../helper/dials';
import config from '../config';
import brush from '../helper/brush';

class RSI extends Component {
  constructor({holder, dataCtx, bbox, options}) {
    super({holder, dataCtx, bbox,
      options: Object.assign({}, Component.dafault, RSI.dafault, options)});
  }

  setData(data) {
    this.data = this.calcData(data);

    this.clear();

    this.drawCaption('RSI');

    this.drawBorder();

    this.calcYAxis(this.data.reduce((initial, next) => {
      if (next.rsi6 != null) {
        initial = initial.concat(next.rsi6);
      }

      if (next.rsi12 != null) {
        initial = initial.concat(next.rsi12);
      }

      if (next.rsi24 != null) {
        initial = initial.concat(next.rsi24);
      }

      return initial;
    }, []));

    this.drawHLine();

    this.drawYLabel();

    this.drawJar([
      {name: 'rsi6', label: 'RSI6', color: this.options.rsi6.color},
      {name: 'rsi12', label: 'RSI12', color: this.options.rsi12.color},
      {name: 'rsi24', label: 'RSI24', color: this.options.rsi24.color}
    ]);

    this.drawData();

    /*

     const data = this.data;
     const values = [];
     for (const item of data) {
     values.push(item.k || 0, item.d || 0, item.j || 0);
     }
     */

    //this.drawHLine();
    //
    //this.drawYLabel();
    //
    //this.drawJar([
    //  {name: 'macd', label: 'MACD', visible: false},
    //  {name: 'diff', label: 'DIFF', color: this.options.diff.color},
    //  {name: 'dea', label: 'DEA', color: this.options.dea.color}
    //]);
    //
    //this.drawData();
  }

  drawData() {
    const data = this.data;

    //macd
    const rsi6s = [];
    const rsi12s = [];
    const rsi24s = [];

    for (let i = 0, ii = data.length; i < ii; i++) {
      const item = data[i];
      const x = this.cx(item.index);

      rsi6s.push({
        x,
        y: this.cy(item.rsi6)
      });

      rsi12s.push({
        x,
        y: this.cy(item.rsi12)
      });

      rsi24s.push({
        x,
        y: this.cy(item.rsi24)
      });
    }

    //draw k
    brush.line({
      ctx: this.dataCtx,
      lines: [
        rsi6s
      ],
      options: {
        color: this.options.rsi6.color,
        thickness: this.options.line.thickness
      }
    });

    //draw d
    brush.line({
      ctx: this.dataCtx,
      lines: [
        rsi12s
      ],
      options: {
        color: this.options.rsi12.color,
        thickness: this.options.line.thickness
      }
    });

    //draw j
    brush.line({
      ctx: this.dataCtx,
      lines: [
        rsi24s
      ],
      options: {
        color: this.options.rsi24.color,
        thickness: this.options.line.thickness
      }
    });

  }

  linestart() {

  }

  linefocus(index, x) {
    const item = this.data[index - this.data[0].index];

    this.updateJar([
      {name: 'rsi6', label: 'RSI6: ' + item.rsi6_d},
      {name: 'rsi12', label: 'RSI12: ' + item.rsi12_d},
      {name: 'rsi24', label: 'RSI24: ' + item.rsi24_d}
    ]);
  }

  lineend() {
    this.updateJar([
      {name: 'rsi6', label: 'RSI6'},
      {name: 'rsi12', label: 'RSI12'},
      {name: 'rsi24', label: 'RSI24'}
    ]);
  }


  calcData(data) {
    //copy
    const tmp = data.map(({index, close, visible}) => {
      return {index, close, visible}
    });

    const rst = [];
    const handler = (index, data, period) => {

      if (index + period > data.length - 1) {
        return void 0;
      }

      let riseSum = 0;
      let downSum = 0;
      let cnt = 0;
      while(cnt < period) {
        let cur = data[index + cnt];
        let prev = data[index + cnt + 1];
        let div = cur.close - prev.close;
        if (div >= 0) {
          riseSum += div;
        } else {
          downSum += Math.abs(div);
        }

        cnt++;
      }


      if (Math.abs(riseSum + downSum) < 0.00001) {
        return 100;
      }

      return riseSum / (riseSum + downSum) * 100;
    };

    for (let i = 0, ii = tmp.length; i < ii; i++) {
      let item = tmp[i];
      let rsi6 = handler(i, data, 6);
      let rsi12 = handler(i, data, 12);
      let rsi24 = handler(i, data, 24);

      item.rsi6 = rsi6;
      item.rsi6_d = typeof rsi6 === 'undefined' ? '--' : rsi6 > 0 ? '+' + rsi6.toFixed(2) : rsi6.toFixed(2);
      item.rsi12 = rsi12;
      item.rsi12_d = typeof rsi12 === 'undefined' ? '--' : rsi12 > 0 ? '+' + rsi12.toFixed(2) : rsi12.toFixed(2);
      item.rsi24 = rsi24;
      item.rsi24_d = typeof rsi24 === 'undefined' ? '--' : rsi24 > 0 ? '+' + rsi24.toFixed(2) : rsi24.toFixed(2);

      if (item.visible) {
        rst.push(item);
      }
    }

    return rst;
  }

  render() {
    return this;
  }
}

RSI.dafault = {
  rsi6: {
    color: '#387FED'
  },
  rsi12: {
    color: '#E08840'
  },
  rsi24: {
    color: '#C1718C'
  },
  line: {
    thickness: 1.2
  }
};

export default RSI;
