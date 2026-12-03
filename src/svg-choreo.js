import { interpolate, normaliseTracks } from './timeline.js';

const DEFAULT_EASING = 'cubic-bezier(.22,.8,.24,1)';
const reducedMotion = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

function asElement(root, target) {
  if (target instanceof Element) return target;
  const selector = target.startsWith('#') || target.startsWith('.') || target.startsWith('[')
    ? target
    : `#${CSS.escape(target)}`;
  return root.querySelector(selector);
}

function transform(element, transforms) {
  const current = element.dataset.svgChoreoTransform
    ? JSON.parse(element.dataset.svgChoreoTransform)
    : { x: 0, y: 0, rotate: 0, scale: 1 };
  const next = { ...current, ...transforms };
  element.dataset.svgChoreoTransform = JSON.stringify(next);
  element.style.transformBox = 'fill-box';
  element.style.transformOrigin = 'center';
  element.style.transform = `translate(${next.x}px, ${next.y}px) rotate(${next.rotate}deg) scale(${next.scale})`;
}

export class SvgChoreo {
  constructor(root, options = {}) {
    if (!(root instanceof Element)) throw new TypeError('SvgChoreo needs an inline SVG element or container.');
    this.root = root;
    this.options = { respectReducedMotion: true, easing: DEFAULT_EASING, ...options };
    this.choreographies = new Map();
    this.running = new Map();
  }

  choreography = {
    set: (name, definition) => {
      if (!name || typeof name !== 'string') throw new TypeError('A choreography name is required.');
      normaliseTracks(definition);
      this.choreographies.set(name, definition);
      return this;
    },
    get: (name) => this.choreographies.get(name),
    delete: (name) => this.choreographies.delete(name)
  };

  play(name, variables = {}) {
    const definition = typeof name === 'string' ? this.choreographies.get(name) : name;
    if (!definition) throw new Error(`Unknown choreography: ${name}`);
    this.stop(typeof name === 'string' ? name : undefined);
    const motionOff = this.options.respectReducedMotion && reducedMotion();
    const jobs = normaliseTracks(definition).flatMap((track) => {
      const target = asElement(this.root, interpolate(track.target, variables));
      if (!target) return [];
      return track.actions.map((action) => this.#action(target, action, track.at, variables, motionOff));
    });
    const done = Promise.all(jobs).then(() => this.running.delete(name));
    this.running.set(name, done);
    return done;
  }

  stop(name) {
    if (name && !this.running.has(name)) return;
    this.root.querySelectorAll('[data-svg-choreo-running]').forEach((element) => {
      element.getAnimations().forEach((animation) => animation.cancel());
      delete element.dataset.svgChoreoRunning;
    });
    if (name) this.running.delete(name);
    else this.running.clear();
  }

  followPointer(target, { x = 4, y = 2, smoothing = 0.14 } = {}) {
    const element = asElement(this.root, target);
    if (!element) throw new Error(`Unknown SVG layer: ${target}`);
    let position = { x: 0, y: 0 };
    const move = (event) => {
      const rect = this.root.getBoundingClientRect();
      const dx = (event.clientX - rect.left) / rect.width - .5;
      const dy = (event.clientY - rect.top) / rect.height - .5;
      position.x += (dx * x - position.x) * smoothing;
      position.y += (dy * y - position.y) * smoothing;
      transform(element, position);
    };
    this.root.ownerDocument.addEventListener('pointermove', move, { passive: true });
    return () => this.root.ownerDocument.removeEventListener('pointermove', move);
  }

  #action(element, rawAction, offset, variables, motionOff) {
    const action = Object.fromEntries(Object.entries(rawAction).map(([key, value]) => [key, interpolate(value, variables)]));
    const duration = motionOff ? 0 : Number(action.duration ?? 350);
    const delay = motionOff ? 0 : Number(offset ?? 0) + Number(action.delay ?? 0);
    element.dataset.svgChoreoRunning = 'true';
    const transition = `transform ${duration}ms ${action.easing ?? this.options.easing} ${delay}ms`;

    if (action.type === 'wait') return new Promise((resolve) => setTimeout(resolve, duration + delay));
    if (action.type === 'set' || action.type === 'move') {
      return new Promise((resolve) => {
        element.style.transition = transition;
        requestAnimationFrame(() => transform(element, {
          x: Number(action.x ?? 0), y: Number(action.y ?? 0),
          rotate: Number(action.rotate ?? 0), scale: Number(action.scale ?? 1)
        }));
        setTimeout(() => { delete element.dataset.svgChoreoRunning; resolve(); }, duration + delay);
      });
    }
    if (action.type === 'flap') return this.#flap(element, action, delay, motionOff);
    if (action.type === 'pulse') return this.#pulse(element, action, delay, motionOff);
    throw new TypeError(`Unsupported action type: ${action.type}`);
  }

  #flap(element, action, delay, motionOff) {
    const duration = motionOff ? 0 : Number(action.duration ?? 130);
    const times = motionOff ? 0 : Number(action.times ?? 3);
    const angle = Number(action.angle ?? 18);
    const total = delay + duration * times * 2;
    const keyframes = [{ transform: 'rotate(0deg)' }, { transform: `rotate(${angle}deg)` }, { transform: 'rotate(0deg)' }];
    const animation = element.animate(keyframes, { duration: duration * 2, delay, iterations: times, easing: action.easing ?? 'ease-in-out' });
    return new Promise((resolve) => setTimeout(() => { animation.cancel(); delete element.dataset.svgChoreoRunning; resolve(); }, total));
  }

  #pulse(element, action, delay, motionOff) {
    const duration = motionOff ? 0 : Number(action.duration ?? 260);
    const scale = Number(action.scale ?? 1.06);
    const animation = element.animate([{ transform: 'scale(1)' }, { transform: `scale(${scale})` }, { transform: 'scale(1)' }], { duration, delay, easing: action.easing ?? 'ease-in-out' });
    return new Promise((resolve) => setTimeout(() => { animation.cancel(); delete element.dataset.svgChoreoRunning; resolve(); }, duration + delay));
  }
}
