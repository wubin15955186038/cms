import Component from '../core/component';
import MACD from './macd';
import KDJ from './kdj';
import RSI from './rsi';
import DMI from './dmi';

class Technique extends Component {
  constructor({holder, dataCtx, bbox, options}) {

    super({holder, dataCtx, bbox,
      options: Object.assign({}, Component.dafault, Technique.dafault, options)});

    this.initialize();
  }

  initialize() {
    this.drawBorder();
  }

  setData(data) {
    this.data = data;

    this.clear();

    this.drawData();
  }

  refresh() {
    this.clear();
    this.technique.clear();
    this.drawData();
  }

  drawData() {
    let type = this.type;
    let inst = this.technique;
    if (inst) {
      inst.clear();
    }

    inst = this.technique = (() => {
      const options = {
        holder: this.holder,
        dataCtx: this.dataCtx,
        bbox: this.bbox
      };

      if (type === Technique.const.type.macd) {
        return new MACD(options);
      } else if (type === Technique.const.type.kdj) {
        return new KDJ(options);
      } else if (type === Technique.const.type.rsi) {
        return new RSI(options);
      } else if (type === Technique.const.type.dmi) {
        return new DMI(options);
      }
    })(type);

    inst.setXAxis(this.xaxis).setData(this.data)
  }

  linestart() {

  }

  linefocus(index, x) {
    this.technique && this.technique.linefocus(index, x);
  }

  lineend() {
    this.technique && this.technique.lineend();
  }

  setType(type) {
    this.type = type;
  }

  getType() {
    return this.type;
  }
}

Technique.const = {
  type: {
    macd: 'macd',
    kdj: 'kdj',
    rsi: 'rsi',
    dmi: 'dmi'
  }
};

export default Technique;
