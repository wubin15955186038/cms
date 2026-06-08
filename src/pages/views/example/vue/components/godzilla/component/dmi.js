import Component from '../core/component';
import dials from '../helper/dials';
import config from '../config';
import brush from '../helper/brush';

class DMI extends Component {
  constructor({holder, dataCtx, bbox, options}) {
    super({holder, dataCtx, bbox,
      options: Object.assign({}, Component.dafault, DMI.dafault, options)});
  }

  setData(data) {
    this.data = this.calcData(data);

    this.clear();

    this.drawCaption('DMI');

    this.drawBorder();

    this.calcYAxis(this.data.reduce((initial, next) => {
      if (next.pdi != null) {
        initial = initial.concat(next.pdi);
      }

      return initial;
    }, []));

    this.drawHLine();

    this.drawYLabel();

    this.drawJar([
      {name: 'pdi', label: '+DI', color: this.options.pdi.color},
      {name: 'mdi', label: '-DI', color: this.options.mdi.color},
      {name: 'adx', label: 'ADX', color: this.options.adx.color},
      {name: 'adxr', label: 'ADXR', color: this.options.adxr.color}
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

  linestart() {

  }

  linefocus(index, x) {
    const item = this.data[index - this.data[0].index];

    this.updateJar([
      {name: 'pdi', label: '+DI: ' + item.pdi_d},
      {name: 'mdi', label: '-DI: ' + item.mdi_d},
      {name: 'adx', label: 'ADX: ' + item.adx_d},
      {name: 'adxr', label: 'ADXR: ' + item.adxr_d}
    ]);
  }

  lineend() {
    this.updateJar([
      {name: 'pdi', label: '+DI:'},
      {name: 'mdi', label: '-DI'},
      {name: 'adx', label: 'ADX'},
      {name: 'adxr', label: 'ADXR'}
    ]);
  }

  drawData() {
    const data = this.data;

    //macd
    const pdis = [];
    const mdis = [];
    const adxs = [];
    const adxrs = [];

    for (let i = 0, ii = data.length; i < ii; i++) {
      const item = data[i];
      const x = this.cx(item.index);

      pdis.push({
        x,
        y: this.cy(item.pdi)
      });

      mdis.push({
        x,
        y: this.cy(item.mdi)
      });

      adxs.push({
        x,
        y: this.cy(item.adx)
      });

      adxrs.push({
        x,
        y: this.cy(item.adxr)
      });
    }

    //draw pdi
    brush.line({
      ctx: this.dataCtx,
      lines: [
        pdis
      ],
      options: {
        color: this.options.pdi.color,
        thickness: this.options.line.thickness
      }
    });

    //draw mdi
    //brush.line({
    //  ctx: this.dataCtx,
    //  lines: [
    //    mdis
    //  ],
    //  options: {
    //    color: this.options.mdi.color,
    //    thickness: this.options.line.thickness
    //  }
    //});
		//
    ////draw adx
    //brush.line({
    //  ctx: this.dataCtx,
    //  lines: [
    //    adxs
    //  ],
    //  options: {
    //    color: this.options.adx.color,
    //    thickness: this.options.line.thickness
    //  }
    //});
		//
    ////draw adxr
    //brush.line({
    //  ctx: this.dataCtx,
    //  lines: [
    //    adxrs
    //  ],
    //  options: {
    //    color: this.options.adxr.color,
    //    thickness: this.options.line.thickness
    //  }
    //});

  }

  calcData(data) {
    //copy
    const tmp = data.map(({index, high, low, close, visible}) => {
      return {index, high, low, close, visible}
    });

    const rst = [];
    const DMI_CYCLE = 14;
    const ADX_CYCLE = 6;
    let pdmSum = 0;
    let mdmSum = 0;
    let trSum = 0;
    let dxSum = 0;
    let adxrSum = 0;
    for (let ii = tmp.length - 1, i = ii; i >= 0; i--) {
      let item = tmp[i];
      let pdm = 0;
      let mdm = 0;
      let tr = item.high - item.low;

      if (i !== ii) {
        let prev = tmp[i + 1];
        //pdm
        pdm = item.high - prev.high;
        pdm = Math.max(0, pdm);

        //mdm
        mdm = item.low - prev.low;
        mdm = Math.max(0, mdm);

        //tr TR=∣最高价-最低价∣和∣最高价-昨收∣和∣昨收-最低价∣的最大值
        tr = Math.max(tr, Math.abs(item.high - prev.close));
        tr = Math.max(tr, Math.abs(item.low - prev.close));
      }

      pdmSum += pdm;
      mdmSum += mdm;
      trSum += tr;

      if (i <= ii - DMI_CYCLE + 1) {
        let trAvg = trSum / DMI_CYCLE;
        if (Math.abs(trAvg) > 0.0001) { //not equal 0
          let pdi = (pdmSum / DMI_CYCLE) / trAvg * 100;
          let mdi = (mdmSum / DMI_CYCLE) / trAvg * 100;
          let dx = Math.abs((pdi - mdi) / (pdi + mdi)) * 100;
          dxSum += dxSum;

          item.pdi = pdi;
          item.pdi_d = pdi > 0 ? '+' + pdi.toFixed(2) : pdi.toFixed(2);
          item.mdi = mdi;
          item.mdi_d = mdi > 0 ? '+' + mdi.toFixed(2) : mdi.toFixed(2);
          item.dx = dx;
        }

        let adx = 0;
        if (i <= ii - DMI_CYCLE - ADX_CYCLE) {
          adx = dxSum / ADX_CYCLE;
          dxSum -= tmp[i + ADX_CYCLE - 1].adx;
        } else {
          adx = dxSum / (ii - DMI_CYCLE - i + 1);
        }
        item.adx = adx;
        item.adx_d = adx > 0 ? '+' + adx.toFixed(2) : adx.toFixed(2);

        let adxr = 0;
        adxrSum += adx;
        if (i <= ii - DMI_CYCLE - ADX_CYCLE) {
          adxr = adxrSum / ADX_CYCLE;
          adxrSum -= tmp[i + ADX_CYCLE - 1].adxr;
        } else {
          adxr = adxrSum / (ii - DMI_CYCLE - i + 1);
        }
        item.adxr = adxr;
        item.adxr_d = adxr > 0 ? '+' + adxr.toFixed(2) : adxr.toFixed(2);

        //first
        let first = tmp[i + DMI_CYCLE - 1];
        pdmSum -= first.pdm;
        mdmSum -= first.mdm;
        trSum -= first.tr;
      }

      item.pdm = pdm;
      item.mdm = mdm;
      item.tr = tr;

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

DMI.dafault = {
  pdi: {
    color: '#387FED'
  },
  mdi: {
    color: '#E08840'
  },
  adx: {
    color: '#C1718C'
  },
  adxr: {
    color: '#22A907'
  },
  line: {
    thickness: 1.2
  }
};

export default DMI;
