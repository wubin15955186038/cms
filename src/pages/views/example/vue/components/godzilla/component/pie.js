import Component from '../core/component';
import brush from '../helper/brush';

class Pie extends Component {

  constructor({holder, type, dataCtx, bbox, options} = {}) {
    super({holder, dataCtx, bbox,
      options: Object.assign({}, Component.dafault, Pie.dafault, options)});

    this.initialize();
  }

  setData(data) {
    //calc Data
    this.data = data;//this.calcData(data);

    this.drawLegend(this.options.legend);

    this.drawData();

    return this;
  }

  drawData() {

    const {x0, y0, x1, y1} = this.bbox;
    let {startAngle, radius} = this.options;
    //let {startAngle = 0, radius, thickness, datas} = this.data;
    const sum = this.data.reduce(function(sum, item) {
      return sum + item.value;
    }, 0);
    const cx = (x0 + x1) / 2;
    const cy = (y0 + y1) / 2;
    for (const {value, label, color} of this.data) {
      const start = startAngle;
      const end = start + (value / sum) * Math.PI * 2;
      const middle = (start + end) / 2;
      //const percent =

      //fan
      brush.fan({
        ctx: this.dataCtx,
        options: {
          x: cx,
          y: cy,
          radius,
          thickness: radius,
          startAngle: start,
          endAngle: end, //60 / 180 * Math.PI
          color
        }
      });

      this.labels.push(
        brush.label({
          holder: this.holder,
          text: `${label}<br>${((value / sum) * 100).toFixed(2)}%`,
          options: {
            x: cx + Math.cos(middle) * radius * 0.5,
            y: cy + Math.sin(middle) * radius * 0.5 - 6,
            size: 12,
            width: radius,
            height: 24,
            lineHeight: 18,
            color: '#fff',
            align: 'center'
          }
        }));

      startAngle = end;

    }
  }
}

Pie.dafault = {
  startAngle: 0
};

export default Pie;
