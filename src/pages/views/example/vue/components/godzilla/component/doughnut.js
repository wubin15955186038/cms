import Component from '../core/component';
import brush from '../helper/brush';
import _ from '../helper/tools'

class Doughnut extends Component {

  constructor({holder, type, dataCtx, bbox, options} = {}) {
    super({holder, dataCtx, bbox,
      options: Object.assign({}, Component.dafault, Doughnut.dafault, options)});

    this.initialize();
  }

  setData(data) {
    //calc Data
    this.data = data;//this.calcData(data);

    this.drawData();

    return this;
  }

  drawData() {
    const {x0, y0, x1, y1} = this.bbox;
    let {startAngle, radius, thickness} = this.options;
    //let {startAngle = 0, radius, thickness, datas} = this.data;
    const sum = this.data.reduce(function(sum, item) {
      return sum + item.value;
    }, 0);

    for (const {value, label, color} of this.data) {
      const cx = (x0 + x1) / 2;
      const cy = (y0 + y1) / 2;
      const start = startAngle;
      const end = start + (value / sum) * Math.PI * 2;
      const middle = (start + end) / 2 % (Math.PI * 2);

      //const percent =

      //fan
      brush.fan({
        ctx: this.dataCtx,
        options: {
          x: cx,
          y: cy,
          radius,
          thickness,
          startAngle: start,
          endAngle: end, //60 / 180 * Math.PI
          color
        }
      });

      //line
      const {lx0, ly0} = {lx0: cx + Math.cos(middle) * (radius + 4), ly0: cy + Math.sin(middle) * (radius + 4)};
      const {lx1, ly1} = {lx1: cx + Math.cos(middle) * (radius + 15), ly1: cy + Math.sin(middle) * (radius + 15)};
      const {lx2, ly2} = (() => {
        let lx2 = 0;
        let ly2 = ly1;
        if (middle >= 0.5 * Math.PI && middle <= 1.5 * Math.PI) {
          lx2 = lx1 - 55;
          lx2 = Math.min(cx - radius * 1.2, lx2);
        } else {
          lx2 = lx1 + 55;
          lx2 = Math.max(cx + radius * 1.2, lx2);
        }
        return {lx2, ly2};
      }).call(this);

      brush.line({
        ctx: this.dataCtx,
        lines: [
          [
            {x: lx0, y: ly0},
            {x: lx1, y: ly1},
            {x: lx2, y: ly2}
          ]
        ],
        options: {
          color: '#888'
        }
      });

      //label
      {
        let lx = null;
        let align = '';
        if (middle >= 0.5 * Math.PI && middle <= 1.5 * Math.PI) {
          lx = lx2 + Math.abs(lx1 - lx2) / 2;
          align = 'left';
        } else {
          lx = lx2 - Math.abs(lx1 - lx2) / 2;
          align = 'right';
        }

        this.labels.push(
          brush.label({
            holder: this.holder,
            text: `${((value / sum) * 100).toFixed(2)}%`,
            options: {
              x: lx,
              y: ly2 - 10,
              size: 12,
              width: Math.abs(lx1 - lx2),
              height: 12,
              color: '#888',
              align: align
            }
          }));


        this.labels.push(
          brush.label({
            holder: this.holder,
            text: `${value.toFixed(2)}`,
            options: {
              x: lx,
              y: ly2 + 10,
              size: 12,
              width: Math.abs(lx1 - lx2),
              height: 12,
              color: '#888',
              align: align
            }
          }));
      }

      startAngle = end;
    }
  }
}

Doughnut.dafault = {
  startAngle: 0
};

export default Doughnut;
