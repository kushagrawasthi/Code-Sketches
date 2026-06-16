let particles = [];
let particleCountSlider;
let speedSlider;
let repulsionSlider;
let sidebar;
const initialParticleCount = 60;

function setup() {
  const canvas = createCanvas(windowWidth, windowHeight);
  canvas.position(0, 0);
  canvas.style('z-index', '0');

  sidebar = createDiv();
  sidebar.style('position', 'fixed');
  sidebar.style('top', '10px');
  sidebar.style('left', '10px');
  sidebar.style('padding', '14px');
  sidebar.style('background', 'rgba(18, 18, 30, 0.95)');
  sidebar.style('color', '#fff');
  sidebar.style('font-family', 'Arial, sans-serif');
  sidebar.style('border-radius', '12px');
  sidebar.style('box-shadow', '0 20px 45px rgba(0, 0, 0, 0.35)');
  sidebar.style('width', '250px');
  sidebar.style('z-index', '1');

  createElement('h2', 'Particle Controls').parent(sidebar);
  createDiv('Particle count').parent(sidebar);
  particleCountSlider = createSlider(10, 1000, initialParticleCount, 1);
  particleCountSlider.parent(sidebar);
  createDiv('Max speed').parent(sidebar);
  speedSlider = createSlider(1, 10, 5, 1);
  speedSlider.parent(sidebar);
  createDiv('Mouse repulsion force').parent(sidebar);
  repulsionSlider = createSlider(0, 40, 8, 1);
  repulsionSlider.parent(sidebar);
  createDiv('').parent(sidebar);

  for (let i = 0; i < initialParticleCount; i++) {
    particles.push(new Particle());
  }
}

function draw() {
  background(30);

  const targetCount = particleCountSlider.value();
  const maxSpeed = speedSlider.value();
  const repulsionStrength = repulsionSlider.value();

  while (particles.length < targetCount) {
    particles.push(new Particle(maxSpeed));
  }
  while (particles.length > targetCount) {
    particles.pop();
  }

  const mousePos = createVector(mouseX, mouseY);
  for (let particle of particles) {
    particle.applyMouseRepulsion(mousePos, repulsionStrength);
    particle.update(maxSpeed);
    particle.checkEdges();
  }

  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      particles[i].collide(particles[j]);
    }
  }

  for (let particle of particles) {
    particle.draw();
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

class Particle {
  constructor(maxSpeed = 12) {
    this.r = random(12, 22);
    this.hitRadius = this.r + 8;
    this.pos = createVector(random(this.hitRadius, width - this.hitRadius), random(this.hitRadius, height - this.hitRadius));
    const angle = random(TWO_PI);
    const startSpeed = random(1, max(maxSpeed, 1));
    this.vel = p5.Vector.fromAngle(angle).mult(startSpeed);
    this.color = color(random(100, 255), random(120, 255), random(150, 255), 220);
    this.mass = this.hitRadius * this.hitRadius;
  }

  update(maxSpeed) {
    this.pos.add(this.vel);
    this.vel.mult(0.96);
    this.vel.limit(maxSpeed);
  }

  applyMouseRepulsion(mousePos, strength) {
    if (strength <= 0) return;

    const delta = p5.Vector.sub(this.pos, mousePos);
    const distance = delta.mag();
    const radius = 180;
    if (distance > 0 && distance < radius) {
      const force = delta.copy().normalize();
      const falloff = (1 - distance / radius);
      force.mult(strength * falloff * 0.08);
      this.vel.add(force);
    }
  }

  checkEdges() {
    if (this.pos.x - this.hitRadius <= 0) {
      this.pos.x = this.hitRadius;
      this.vel.x *= -0.9;
    } else if (this.pos.x + this.hitRadius >= width) {
      this.pos.x = width - this.hitRadius;
      this.vel.x *= -0.9;
    }

    if (this.pos.y - this.hitRadius <= 0) {
      this.pos.y = this.hitRadius;
      this.vel.y *= -0.9;
    } else if (this.pos.y + this.hitRadius >= height) {
      this.pos.y = height - this.hitRadius;
      this.vel.y *= -0.9;
    }
  }

  collide(other) {
    const delta = p5.Vector.sub(other.pos, this.pos);
    const dist = delta.mag();
    const minDist = this.hitRadius + other.hitRadius;
    if (dist > 0 && dist < minDist) {
      const overlap = minDist - dist;
      const correction = delta.copy().normalize().mult(overlap * 0.5);
      other.pos.add(correction);
      this.pos.sub(correction);

      const normal = delta.copy().normalize();
      const relativeVel = p5.Vector.sub(this.vel, other.vel);
      const speed = relativeVel.dot(normal);
      if (speed > 0) return;

      const restitution = 0.92;
      const impulse = (-(1 + restitution) * speed) / (1 / this.mass + 1 / other.mass);
      const impulseVec = normal.mult(impulse);
      this.vel.add(p5.Vector.div(impulseVec, this.mass));
      other.vel.sub(p5.Vector.div(impulseVec, other.mass));
    }
  }

  draw() {
    noStroke();
    fill(this.color);
    ellipse(this.pos.x, this.pos.y, this.r * 2);
  }
}
