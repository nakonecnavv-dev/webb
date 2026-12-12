import { http } from './http.js';

export class ItemService {
  #resource;
  #ttl;
  #cache = new Map();

  constructor(resource, { ttl = 60_000 } = {}) {
    this.#resource = resource;
    this.#ttl = ttl;
  }

  #read(key) {
    const entry = this.#cache.get(key);
    if (!entry) return undefined;
    if (Date.now() - entry.time > this.#ttl) {
      this.#cache.delete(key);
      return undefined;
    }
    return entry.value;
  }

  #write(key, value) {
    this.#cache.set(key, { value, time: Date.now() });
    return value;
  }

  clearCache() {
    this.#cache.clear();
  }

  async list(params = {}) {
    const key = `list:${JSON.stringify(params)}`;
    const cached = this.#read(key);
    if (cached) return cached;

    const response = await http.get(`/${this.#resource}`, { params });
    const total = Number(response.headers['x-total-count'] ?? response.data.length);
    return this.#write(key, { items: response.data, total });
  }

  async getById(id) {
    const key = `item:${id}`;
    const cached = this.#read(key);
    if (cached) return cached;

    try {
      const { data } = await http.get(`/${this.#resource}/${id}`);
      return this.#write(key, data);
    } catch (error) {
      if (error.status === 404) return null;
      throw error;
    }
  }

  async create(payload) {
    const { data } = await http.post(`/${this.#resource}`, payload);
    this.clearCache();
    return data;
  }
}    