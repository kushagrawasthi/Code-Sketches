let font;
let cmds = [];
let pts = [];
let input;
let slider;
let currentStr = "Hello";

const FONT_SIZE = 180;
const HIT_R = 10;
const STIFFNESS = 0.015;
const DAMPING = 0.94;
const MOUSE_RADIUS = 40;
const JITTER = 2.5;

function makePoint(cmd, xProp, yProp, type, scale = 1) {
  return {
    cmd, xProp, yProp, type, scale,
    origX: cmd[xProp],
    origY: cmd[yProp],
    vx: 0, vy: 0,
    get x() { return this.cmd[this.xProp]; },
    set x(v) { this.cmd[this.xProp] = v; },
    get y() { return this.cmd[this.yProp]; },
    set y(v) { this.cmd[this.yProp] = v; },
  };
}

function rebuildGlyphs() {
  pts = [];

  const bounds = font.textBounds(currentStr, 0, 0, FONT_SIZE);
  const x = width / 2 - bounds.x - bounds.w / 2;
  const y = height / 2 - bounds.y - bounds.h / 2;

  cmds = font.font.getPath(currentStr, x, y, FONT_SIZE).commands;

  for (const cmd of cmds) {
    if (cmd.type === "M" || cmd.type === "L") {
      pts.push(makePoint(cmd, "x", "y", "anchor", 1));
    } else if (cmd.type === "C") {
      pts.push(makePoint(cmd, "x1", "y1", "control", 2));
      pts.push(makePoint(cmd, "x2", "y2", "control", 2));
      pts.push(makePoint(cmd, "x", "y", "anchor", 1));
    } else if (cmd.type === "Q") {
      pts.push(makePoint(cmd, "x1", "y1", "control", 2));
      pts.push(makePoint(cmd, "x", "y", "anchor", 1));
    }
  }
}

function preload() {
  font = loadFont("assets/TrystVF.ttf");
}

function setup() {
  const canvas = createCanvas(windowWidth, windowHeight);
  canvas.position(0, 0);
  canvas.style("z-index", "0");

  input = createInput(currentStr);
  input.position(20, 20);
  input.style("z-index", "1");
  input.style("font-size", "15px");
  input.style("padding", "7px 12px");
  input.style("background", "rgba(255,255,255,0.08)");
  input.style("color", "white");
  input.style("border", "1px solid rgba(255,255,255,0.25)");
  input.style("border-radius", "6px");
  input.style("outline", "none");
  input.style("font-family", "monospace");
  input.input(() => {
    currentStr = input.value();
    rebuildGlyphs();
  });

  slider = createSlider(0, 50, 1, 0.1);
  slider.position(20, 60);
  slider.style("z-index", "1");
  slider.style("width", "160px");
  slider.style("accent-color", "white");

  rebuildGlyphs();
}

function draw() {
  background("black");

  for (const pt of pts) {
    if (dist(mouseX, mouseY, pt.x, pt.y) < MOUSE_RADIUS) {
      const j = JITTER * slider.value();
      pt.vx += random(-j, j) * pt.scale;
      pt.vy += random(-j, j) * pt.scale;
    }
    pt.vx += (pt.origX - pt.x) * STIFFNESS;
    pt.vy += (pt.origY - pt.y) * STIFFNESS;
    pt.vx *= DAMPING;
    pt.vy *= DAMPING;
    pt.x += pt.vx;
    pt.y += pt.vy;
  }

  // Bezier outlines
  noFill();
  stroke(255);
  strokeWeight(1);
  for (const cmd of cmds) {
    if (cmd.type === "M") {
      beginShape();
      vertex(cmd.x, cmd.y);
    } else if (cmd.type === "L") {
      vertex(cmd.x, cmd.y);
    } else if (cmd.type === "C") {
      bezierVertex(cmd.x1, cmd.y1, cmd.x2, cmd.y2, cmd.x, cmd.y);
    } else if (cmd.type === "Q") {
      quadraticVertex(cmd.x1, cmd.y1, cmd.x, cmd.y);
    } else if (cmd.type === "Z") {
      endShape(CLOSE);
    }
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  rebuildGlyphs();
}
