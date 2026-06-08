import Component from '../core/component';
import dials from '../helper/dials';
import config from '../config';
import brush from '../helper/brush';

class KDJ extends Component {
  constructor({holder, dataCtx, bbox, options}) {
    super({holder, dataCtx, bbox,
      options: Object.assign({}, Component.dafault, KDJ.dafault, options)});
  }

  setData(data) {
    this.data = this.calcData(data);

    this.clear();

    this.drawCaption('KDJ');

    this.drawBorder();

    this.calcYAxis(this.data.reduce((initial, next) => {
      if (next.k != null) {
        initial = initial.concat(next.k);
      }

      if (next.d != null) {
        initial = initial.concat(next.d);
      }

      if (next.j != null) {
        initial = initial.concat(next.j);
      }

      return initial;
    }, []));

    this.drawHLine();

    this.drawYLabel();

    this.drawJar([
      {name: 'k', label: 'K', color: this.options.k.color},
      {name: 'd', label: 'D', color: this.options.d.color},
      {name: 'j', label: 'J', color: this.options.j.color}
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
    const ks = [];
    const ds = [];
    const js = [];

    for (let i = 0, ii = data.length; i < ii; i++) {
      const item = data[i];
      const x = this.cx(item.index);

      ks.push({
        x,
        y: this.cy(item.k)
      });

      ds.push({
        x,
        y: this.cy(item.d)
      });

      js.push({
        x,
        y: this.cy(item.j)
      });
    }

    //draw k
    brush.line({
      ctx: this.dataCtx,
      lines: [
        ks
      ],
      options: {
        color: this.options.k.color,
        thickness: this.options.line.thickness
      }
    });

    //draw d
    brush.line({
      ctx: this.dataCtx,
      lines: [
        ds
      ],
      options: {
        color: this.options.d.color,
        thickness: this.options.line.thickness
      }
    });

    //draw j
    brush.line({
      ctx: this.dataCtx,
      lines: [
        js
      ],
      options: {
        color: this.options.j.color,
        thickness: this.options.line.thickness
      }
    });

  }

  linestart() {

  }

  linefocus(index, x) {
    const item = this.data[index - this.data[0].index];

    this.updateJar([
      {name: 'k', label: 'K: ' + item.k_d},
      {name: 'd', label: 'D: ' + item.d_d},
      {name: 'j', label: 'J: ' + item.j_d}
    ]);
  }

  lineend() {
    this.updateJar([
      {name: 'k', label: 'K'},
      {name: 'd', label: 'D'},
      {name: 'j', label: 'J'}
    ]);
  }


  calcData(data) {
    //copy
    const tmp = data.map(({index, close, low, high, visible}) => {
      return {index, close, low, high, visible}
    });

    //calc
    const rst = [];
    for (let ii = tmp.length - 1, i = ii; i >= 0; i--) {

      let item = tmp[i];
      let close = item.close;
      let {low, high} = ((tmp) => {
        let low = Number.MAX_VALUE;
        let high = Number.MIN_VALUE;
        for (let j = i, jj = Math.min(tmp.length, j + 9); j < jj; j++) {
          let item = tmp[j];
          low = Math.min(low, item.low);
          high = Math.max(high, item.high);
        }

        return {low, high};
      })(tmp, i);

      let rsv = Math.abs(high - low) < 0.0001 ? 100 : (close - low) / (high - low) * 100;
      let k = 50;
      let d = 50;
      let j = 50;

      if (i !== ii) {
        let prev = tmp[i + 1];
        k = prev.k * 2 / 3 + rsv / 3;
        d = prev.d * 2 / 3 + k / 3;
        j = k * 3 - d * 2;
      }

      item.k = k;
      item.k_d = k > 0 ? '+' + k.toFixed(2) : k.toFixed(2);
      item.d = d;
      item.d_d = d > 0 ? '+' + d.toFixed(2) : d.toFixed(2);
      item.j = j;
      item.j_d = j > 0 ? '+' + j.toFixed(2) : j.toFixed(2);


      //item.ema12 = ema12;
      //item.ema26 = ema26;
      //item.diff = diff;
      //item.diff_d = diff > 0 ? '+' + diff.toFixed(2) : diff.toFixed(2);
      //item.dea = dea;
      //item.dea_d = dea > 0 ? '+' + dea.toFixed(2) : dea.toFixed(2);
      //item.macd = macd;
      //item.macd_d = macd > 0 ? '+' + macd.toFixed(2) : macd.toFixed(2);
      //item.macd_c = Math.abs(macd) < 0.0001 ? cunchange : macd > 0 ? crise : cdown;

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

KDJ.dafault = {
  k: {
    color: '#387FED'
  },
  d: {
    color: '#E08840'
  },
  j: {
    color: '#C1718C'
  },
  line: {
    thickness: 1.2
  }
};

export default KDJ;
