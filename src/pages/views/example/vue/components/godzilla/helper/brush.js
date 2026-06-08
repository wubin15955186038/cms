import dials from './dials';

const dafault = {
  line: {
    color: '#D8D8D8'
  },
  font: {
    color: '#999'
  }
};

const brush = {
  line({
    ctx,
    lines = [],
    options: {
      thickness = 1, color = dafault.line.color} = {}
    }) {
    ctx.save();

    ctx.lineWidth = thickness;
    ctx.strokeStyle = color;

    for (const points of lines) {
      ctx.beginPath();
      for (let j = 0, jj = points.length; j < jj; j++) {
        let point = points[j];
        if (!j) {
          ctx.moveTo(dials.x(point.x), dials.y(point.y));
        } else {
          ctx.lineTo(dials.x(point.x), dials.y(point.y));
        }
      }
      ctx.stroke();
    }

    ctx.restore();
  },

  path({
    ctx,
    points = [],
    rect: {
      x0 = 0,
      y0 = 0,
      x1 = 0,
      y1 = 0
    } = {},
    options: {
      linear = null
      } = {}
    }) {

    ctx.save();


    if (linear) {
      const rect = linear.rect;
      const gradients = linear.gradients;
      const fillStyle = ctx.createLinearGradient(dials.x(rect.x0), dials.y(rect.y0), dials.x(rect.x1), dials.y(rect.y1));
      for (let i = 0, ii = gradients.length; i < ii; i++) {
        let item = gradients[i];
        fillStyle.addColorStop(i, item);
      }
      //for (const [i, item] of gradients.entries()) {
      //  fillStyle.addColorStop(i, item);
      //}
      ctx.fillStyle = fillStyle;
    }

    ctx.beginPath();
    for (let i = 0, ii = points.length; i < ii; i++) {
      let point = points[i];
      if (!i) {
        ctx.moveTo(dials.x(point.x), dials.y(point.y));
      } else {
        ctx.lineTo(dials.x(point.x), dials.y(point.y));
      }
    }


    /*
    for (const [i, {x, y}] of points.entries()) {
      if (!i) {
        ctx.moveTo(dials.x(x), dials.y(y));
      } else {
        ctx.lineTo(dials.x(x), dials.y(y));
      }
    }
    */
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  },

  rect({
    ctx,
    rect: {
      x0,
      y0,
      x1,
      y1
    },
    options: {
      color = dafault.font.color
    }}) {
    ctx.save();

    ctx.fillStyle = color;
    ctx.strokeStyle = color;

    ctx.beginPath();
    if (Math.abs(x0 - x1) < 0.001) {
      ctx.moveTo(dials.x(x0), dials.y(y0));
      ctx.lineTo(dials.x(x0), dials.y(y1));
    } else {
      ctx.moveTo(dials.x(x0), dials.y(y0));
      ctx.lineTo(dials.x(x1), dials.y(y0));
      ctx.lineTo(dials.x(x1), dials.y(y1));
      ctx.lineTo(dials.x(x0), dials.y(y1));
      ctx.closePath();
    }

    ctx.fill();
    ctx.stroke();

    ctx.restore();
  },

  fan({
    ctx,
    options: {
      x,
      y,
      radius,
      thickness,
      startAngle,
      endAngle,
      color
    }
  }) {

    ctx.save();

    ctx.beginPath();
    ctx.fillStyle = color;

    x = dials.x(x);
    y = dials.y(y);
    radius = dials.x(radius);
    thickness = dials.x(thickness);

    ctx.beginPath();
    ctx.moveTo(x + Math.cos(startAngle) * radius, y + Math.sin(startAngle) * radius);
    ctx.arc(x, y, radius, startAngle, endAngle, false);
    ctx.lineTo(x + Math.cos(endAngle) * (radius - thickness), y + Math.sin(endAngle) * (radius - thickness));
    ctx.arc(x, y, (radius - thickness), endAngle, startAngle, true);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  },

  label({
    holder,
    text,
    options: {
      color = dafault.font.color,
      x = 0,
      y = 0,
      x2 = void 0,
      width = 60,
      height = 0,
      size = 12,
      align = 'center',
      zIndex = 0,
      opacity = 0.8,
      margin = {},
      display = 'block',
      bgColor = '',
      className = '',
      lineHeight = ''
    } = {}}) {
    const div = document.createElement('div');
    let cssText = `
      position: absolute;
      margin-left: ${typeof margin.left === 'undefined' ? (-width / 2) : margin.left}px;
      margin-top: ${typeof margin.top === 'undefined' ? (-(height || size) / 2) : margin.top}px;
      top: ${y}px;
      height: ${height || size}px;
      line-height: ${lineHeight || height || size}px;
      font-size: ${size}px;
      color: ${color};
      text-align: ${align};
      z-index: ${zIndex};
      opacity: ${opacity};
      display: ${display};
      background-color: ${bgColor};
      white-space: nowrap;
    `;

    if (x2) {
      cssText += `right: ${x2}px;`;
    } else {
      cssText += `left: ${x}px;`
    }

    if (width) {
      cssText += `width: ${width}px;`
    }

    if (className) {
      div.className = className;
    }

    div.style.cssText = cssText;
    div.innerHTML = text;

    holder.appendChild(div);

    return div;
  },

  clear({ctx, x0, y0, x1, y1}) {
    ctx.save();

    ctx.clearRect(dials.x(x0), dials.y(y0), dials.x(x1 - x0), dials.y(y1 - y0));

    ctx.restore();
  }
};

export default brush;
