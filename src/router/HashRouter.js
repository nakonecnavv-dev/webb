export class HashRouter {
  #routes = [];
  #fallback;

  constructor({ fallback } = {}) {
    this.#fallback = fallback;
  }

  on(pattern, handler) {
    const keys = [];
    const source = pattern.replace(/:([a-zA-Z]+)/g, (_, key) => {
      keys.push(key);
      return '([^/]+)';
    });
    this.#routes.push({ regex: new RegExp(`^${source}$`), keys, handler });
    return this;
  }

  navigate(path) {
    window.location.hash = path;
  }

  #resolve() {
    const path = window.location.hash.replace(/^#/, '') || '/';
    for (const route of this.#routes) {
      const match = route.regex.exec(path);
      if (match) {
        const params = Object.fromEntries(
          route.keys.map((key, index) => [key, decodeURIComponent(match[index + 1])]),
        );
        route.handler(params);
        return;
      }
    }
    if (this.#fallback) this.navigate(this.#fallback);
  }

  start() {
    window.addEventListener('hashchange', () => this.#resolve());
    this.#resolve();
    return this;
  }
}