import { escapeHtml, formatPrice } from '../utils/dom.js';

export class CourseDetailsView {
  #root;

  constructor(root) {
    this.#root = root;
  }

  showLoading() {
    this.#root.setAttribute('aria-busy', 'true');
    this.#root.innerHTML = '<p class="state" data-state="loading" role="status">Loading course…</p>';
  }

  showError(message) {
    this.#root.setAttribute('aria-busy', 'false');
    this.#root.innerHTML = `<p class="state" data-state="error" role="alert">Could not load the course. ${escapeHtml(message)}</p>`;
  }

  showNotFound() {
    this.#root.setAttribute('aria-busy', 'false');
    this.#root.innerHTML =
      '<p class="state" data-state="error" role="alert">Course not found. <a href="courses.html">Browse all courses</a>.</p>';
  }

  render({ course, instructor, categoryName, reviews }) {
    const image = `assets/images/${escapeHtml(course.image)}`;
    const title = escapeHtml(course.title);
    const instructorName = escapeHtml(instructor?.name ?? 'Unknown instructor');

    const reviewsHtml = reviews.length
      ? reviews
          .map(
            (review) => `
              <article class="review">
                <h3 class="review__author">${escapeHtml(review.author)}</h3>
                <p class="review__rating">★ ${escapeHtml(review.rating)} of 5</p>
                <p class="review__text">${escapeHtml(review.text)}</p>
              </article>`,
          )
          .join('')
      : '<p>No reviews yet.</p>';

    this.#root.setAttribute('aria-busy', 'false');
    this.#root.innerHTML = `
      <div class="course">
        <article class="course__content">
          <picture class="course__picture">
            <source type="image/webp"
              srcset="${image}-360.webp 360w, ${image}-768.webp 768w, ${image}-1280.webp 1280w"
              sizes="(max-width: 768px) 100vw, 60vw" />
            <img class="course__image" src="${image}-768.webp" width="1280" height="720"
              alt="${title} course cover" />
          </picture>

          ${course.popular ? '<span class="course__badge">Popular</span>' : ''}
          <h1 class="course__title">${title}</h1>
          <p class="course__meta">${escapeHtml(categoryName)} · ${escapeHtml(course.level)} · ${escapeHtml(course.durationHours)} hours · ${instructorName}</p>
          <p class="course__rating">★ ${escapeHtml(course.rating)} (${escapeHtml(course.reviewsCount)} reviews)</p>

          <section class="course__section" aria-labelledby="about-title">
            <h2 class="course__section-title" id="about-title">What you will learn</h2>
            <p class="course__text">${escapeHtml(course.summary)}</p>
          </section>

          <section class="course__section" aria-labelledby="instructor-title">
            <h2 class="course__section-title" id="instructor-title">Instructor</h2>
            <div class="instructor">
              <h3 class="instructor__name">${instructorName}</h3>
              <p class="instructor__bio">${escapeHtml(instructor?.role ?? '')}. ${escapeHtml(instructor?.bio ?? '')}</p>
            </div>
          </section>

          <section class="course__section" aria-labelledby="reviews-title">
            <h2 class="course__section-title" id="reviews-title">Reviews</h2>
            ${reviewsHtml}
          </section>
        </article>

        <aside class="purchase" aria-labelledby="purchase-title">
          <h2 class="purchase__title" id="purchase-title">Enroll</h2>
          <p class="purchase__price">${formatPrice(course.price)}</p>
          <p class="purchase__note">Lifetime access</p>
          <a class="purchase__button" href="enrollment.html?course=${escapeHtml(course.id)}">Enroll now</a>
        </aside>
      </div>`;
  }
}