import Component from '../core/component';
import brush from '../helper/brush';
import config from '../config';
import dials from '../helper/dials';
import _ from '../helper/tools'

class Column extends Component {

  constructor({holder, type, dataCtx, bbox, options} = {}) {
    super({holder, dataCtx, bbox,
      options: Object.assign({}, Component.dafault, Column.dafault, options)});

    this.initialize();
  }

  setData(data) {
    //calc Data
    this.data = data;//this.calcData(data);

    this.clear();

    this.calcYAxis();

    this.drawZeroLine();

    this.drawData();

    return this;
  }

  calcYAxis() {
    const data = this.data;

    //yaxis
    const yaxis = this.yaxis = [];
    //max, min
    const values = [];
    for (const {brunt_net_in} of data) {
      if (brunt_net_in) values.push(brunt_net_in);
    }

    let max = Math.max(...values);
    let min = Math.min(...values);

    if (max < 0) {
      max = 0;
    } else if (min > 0) {
      min = 0;
    }

    yaxis.min = min;
    yaxis.max = max;

    return yaxis;
  }

  drawZeroLine() {
    const {x0, y0, x1, y1} = this.bbox;

    const zy = this.cy(0);
    brush.line({
      ctx: this.dataCtx,
      lines: [
        [{x: x0, y: zy}, {x: x1, y: zy}]
      ],
      options: {
        thickness: 2
      }
    });
  }

  cy(yv, bbox) {
    const yaxis = this.yaxis;
    let {y0, y1} = bbox || this.bbox;
    if (yaxis.min > -0.0001) { // all positive
      y1 -= 16;
    }

    if (yaxis.max < 0.0001) { // all negative
      y0 += 16;
    }

    const {max, min} = this.yaxis;
    return y1 - (yv - min) * (y1 - y0) / (max - min);
  }

  drawData() {
    const xaxis = this.xaxis;
    const {x0, y0, x1, y1} = this.bbox;
    const data = this.data;
    const rise = config.chart.trend.color.rise;
    const down = config.chart.trend.color.down;
    const thickness = (dials.fit(xaxis.max - xaxis.min, x1 - x0) || 1) * 0.8;
    const zy = this.cy(0);
    const fontSize = 12;

    for (const {index, brunt_net_in} of data) {
      const x = this.cx(index);
      const vy = this.cy(brunt_net_in);
      const color = brunt_net_in >= 0 ? rise : down

      brush.rect({
        ctx: this.dataCtx,
        rect: {
          x0: x - thickness / 2,
          y0: zy,
          x1: x + thickness / 2,
          y1: vy
        },
        options: {
          color
        }
      });

      this.labels.push(
        brush.label({
          holder: this.holder,
          text: _.numeric(brunt_net_in, 2),
          options: {
            x,
            y: brunt_net_in >= 0 ? zy + fontSize * 0.75 : zy - fontSize * 0.75,
            size: fontSize,
            width: 100,
            height: fontSize,
            color
          }
      }))
    }
  }

}

Column.const = {

};

export default Column;
