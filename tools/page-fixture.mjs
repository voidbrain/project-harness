// The invented app of test-page-check.mjs. jsdom stands in for the browser and draws nothing, so a page says where its
// parts are: data-box="left top width height" for an element, data-text for its text; without one it is where its parent
// is. The driver has the four functions a project gives the tool.
import { JSDOM } from 'jsdom';

const TOKENS = ':root { --ink: rgb(20, 20, 20); --paper: rgb(255, 255, 255); }';
const DARK = ':root { --ink: rgb(240, 240, 240); --paper: rgb(10, 10, 10); }';
export const SETTINGS = {
  languages: ['en'],
  routes: ['/'],
  pairs: [{ text: '--ink', on: '--paper' }],
};

/** `pages`: { route: html, or { html, css, run(window) } }; `ignores`: what of the view the app does not follow. */
export function driver(pages, { ignores = [] } = {}) {
  const pictures = [];
  let window;
  const parse = (said) => {
    const [left, top, width, height] = said.split(' ').map(Number);
    return { left, top, width, height, right: left + width, bottom: top + height };
  };
  const box = (el) => {
    const own = el.closest('[data-box]');
    return parse(own?.dataset.box ?? '0 0 100 20');
  };
  const open = async (route, view) => {
    const page = typeof pages[route] === 'string' ? { html: pages[route] } : pages[route];
    const theme = ignores.includes('theme') ? 'light' : view.theme;
    const lang = ignores.includes('language') ? 'xx' : view.language;
    const width = ignores.includes('width') ? 1000 : view.width;
    const css = `${TOKENS}${theme === 'dark' ? DARK : ''} body { color: var(--ink); } ${page.css ?? ''}`;
    window = new JSDOM(
      `<!doctype html><html lang="${lang}" data-theme="${theme}"><head><title>Shop</title><style>${css}</style></head><body>${page.html}</body></html>`,
      { runScripts: 'outside-only', url: `https://shop.example${route}` },
    ).window;
    const { document, Element, Range } = window;
    window.innerWidth = width;
    Object.defineProperty(document.documentElement, 'clientWidth', { value: width });
    Object.defineProperty(document.documentElement, 'scrollWidth', {
      get: () => Math.max(width, ...[...document.querySelectorAll('[data-wide]')].map((e) => box(e).right)),
    });
    window.matchMedia = () => ({ matches: true });
    Element.prototype.scrollIntoView = () => {};
    window.scrollTo = () => {};
    Element.prototype.getBoundingClientRect = function () {
      return box(this);
    };
    Element.prototype.getClientRects = function () {
      return this.closest('[hidden]') ? [] : [box(this)];
    };
    Range.prototype.getClientRects = function () {
      const el = this.startContainer.parentElement;
      if (el.closest('[hidden]')) return [];
      // a box that says data-fits="n" holds words of n letters
      const longest = Math.max(...el.textContent.split(/\s+/).map((w) => w.length));
      const r = parse(el.dataset.text ?? el.closest('[data-box]')?.dataset.box ?? '0 0 100 20');
      return [longest > Number(el.dataset.fits ?? Infinity) ? { ...r, right: r.right + 90, width: r.width + 90 } : r];
    };
    document.elementFromPoint = (x, y) =>
      [...document.querySelectorAll('body [data-box]')]
        .filter((e) => !e.closest('[hidden]'))
        .findLast((e) => {
          const r = box(e);
          return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
        }) ?? document.body;
    page.run?.(window);
  };
  const press = async (key) => {
    const { document } = window;
    const active = document.activeElement;
    const event = new window.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
    if (!active.dispatchEvent(event)) return;
    if (key === 'Enter' && active.matches('button, a[href]')) active.click();
    if (key !== 'Tab') return;
    const stops = [...document.querySelectorAll('a[href], button, input, [tabindex]')].filter(
      (e) => e.tabIndex >= 0 && !e.disabled && !e.closest('[hidden]'),
    );
    (stops[stops.indexOf(active) + 1] ?? document.body).focus();
    if (active === stops.at(-1)) active.blur();
  };
  return { open, press, pictures, evaluate: async (x) => window.eval(x), picture: async (file) => pictures.push(file) };
}
