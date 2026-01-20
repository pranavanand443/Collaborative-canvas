export class CanvasManager {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
  
      this.resize();
      window.addEventListener("resize", () => this.resize());
  
      this.isDrawing = false;
      this.currentStroke = null;
    }
  
    resize() {
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight - 50;
    }
  
    startStroke({ x, y, color, width, tool }) {
        this.currentStroke = {
          id: crypto.randomUUID(),
          tool,
          color,
          width,
          points: [{ x, y }]
        };
      
        if (tool === "eraser") {
          this.ctx.globalCompositeOperation = "destination-out";
          this.ctx.strokeStyle = "rgba(0,0,0,1)";
        } else {
          this.ctx.globalCompositeOperation = "source-over";
          this.ctx.strokeStyle = color;
        }
      
        this.ctx.lineWidth = width;
        this.ctx.lineCap = "round";
      
        this.ctx.beginPath();
        this.ctx.moveTo(x, y);
      }
      
  
      addPoint({ x, y }) {
        if (!this.currentStroke) return;
    
        this.currentStroke.points.push({ x, y });
        this.ctx.lineTo(x, y);
        this.ctx.stroke();
        this.ctx.lineJoin = "round";

      }

     

      endStroke() {
        this.ctx.globalCompositeOperation = "source-over";
        const stroke = this.currentStroke;
        this.currentStroke = null;
        return stroke;
      }
      
    drawStroke(stroke) {
        if (stroke.tool === "eraser") {
          this.ctx.globalCompositeOperation = "destination-out";
          this.ctx.strokeStyle = "rgba(0,0,0,1)";
        } else {
          this.ctx.globalCompositeOperation = "source-over";
          this.ctx.strokeStyle = stroke.color;
        }
      
        this.ctx.lineWidth = stroke.width;
        this.ctx.lineCap = "round";
      
        this.ctx.beginPath();
        stroke.points.forEach((p, i) => {
          if (i === 0) this.ctx.moveTo(p.x, p.y);
          else this.ctx.lineTo(p.x, p.y);
        });
        this.ctx.stroke();
      
        // RESET (VERY IMPORTANT)
        this.ctx.globalCompositeOperation = "source-over";
      }
      
  
    clear() {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
  }
  