import '../../styles/scss/main.scss';
import { ItemService } from '../api/ItemService.js';
import { courseCardTemplate } from '../ui/ListView.js';
import { escapeHtml } from '../utils/dom.js';

const courses = new ItemService('courses');
const categories = new ItemService('categories');
const instructors = new ItemService('instructors');
const list = document.querySelector('#featured-list');

async function init() {
  list.setAttribute('aria-busy', 'true');
  list.innerHTML = '<p class="state" data-state="loading" role="status">Loading featured courses…</p>';

  try {
    const [top, categoryList, instructorList] = await Promise.all([
      courses.list({ _limit: 3, _sort: 'rating', _order: 'desc' }),
      categories.list(),
      instructors.list(),
    ]);

    const categoryNames = new Map(categoryList.items.map((item) => [item.id, item.name]));
    const instructorNames = new Map(instructorList.items.map((item) => [item.id, item.name]));

    list.innerHTML = top.items
      .map((course) =>
        courseCardTemplate(
          course,
          categoryNames.get(course.categoryId) ?? '',
          instructorNames.get(course.instructorId) ?? '',
        ),
      )
      .join('');
  } catch (error) {
    list.innerHTML = `<p class="state" data-state="error" role="alert">Could not load featured courses. ${escapeHtml(error.message)}</p>`;
  } finally {
    list.setAttribute('aria-busy', 'false');
  }
}

init();