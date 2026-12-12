import { escapeHtml, formatPrice } from '../utils/dom.js';

export function courseCardTemplate(course, categoryName, instructorName) {
  const image = `assets/images/${escapeHtml(course.image)}`;
  const title = escapeHtml(course.title);

  return `
    <article class="course-card">
      <picture class="course-card__picture">
        <source type="image/webp"
          srcset="${image}-360.webp 360w, ${image}-768.webp 768w, ${image}-1280.webp 1280w"
          sizes="(max-width: 768px) 100vw, 33vw" />
        <img class="course-card__image" src="${image}-768.webp" width="768" height="432"
          alt="${title} course cover" loading="lazy" />
      </picture>
      ${course.popular ? '<span class="course-card__badge">Popular</span>' : ''}
      <h3 class="course-card__title">${title}</h3>
      <p class="course-card__meta">${escapeHtml(instructorName)} · ${escapeHtml(categoryName)} · ${escapeHtml(course.level)}</p>
      <p class="course-card__rating">★ ${escapeHtml(course.rating)} (${escapeHtml(course.reviewsCount)} reviews)</p>
      <p class="course-card__price">${formatPrice(course.price)}</p>
      <a class="course-card__link" href="course-details.html#/item/${escapeHtml(course.id)}"
        aria-label="View details of ${title}">View details</a>
    </article>`;
}

export class ListView {
  #grid;
  #status;

  constructor(grid, status) {
    this.#grid = grid;
    this.#status = status;
  }

  showLoading() {
    this.#grid.setAttribute('aria-busy', 'true');
    this.#grid.replaceChildren();
    this.#setStatus('Loading courses…', 'loading');
  }

  showError(message) {
    this.#grid.setAttribute('aria-busy', 'false');
    this.#grid.replaceChildren();
    this.#setStatus(`Could not load courses. ${message}`, 'error');
  }

  showEmpty() {
    this.#grid.setAttribute('aria-busy', 'false');
    this.#grid.replaceChildren();
    this.#setStatus('No courses match your filters.', 'empty');
  }

  render(items, lookup) {
    this.#grid.setAttribute('aria-busy', 'false');
    this.#grid.innerHTML = items
      .map((course) =>
        courseCardTemplate(
          course,
          lookup.categories.get(course.categoryId) ?? '',
          lookup.instructors.get(course.instructorId) ?? '',
        ),
      )
      .join('');
    this.#setStatus(`Showing ${items.length} courses`, 'ready');
  }

  #setStatus(text, state) {
    this.#status.textContent = text;
    this.#status.dataset.state = state;
  }
}
