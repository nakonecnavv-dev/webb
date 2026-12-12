import '../../styles/scss/main.scss';
import { ItemService } from '../api/ItemService.js';
import { HashRouter } from '../router/HashRouter.js';
import { CourseDetailsView } from '../ui/CourseDetailsView.js';

const courses = new ItemService('courses');
const instructors = new ItemService('instructors');
const categories = new ItemService('categories');
const reviews = new ItemService('reviews', { ttl: 30_000 });

const view = new CourseDetailsView(document.querySelector('#course-root'));
const breadcrumb = document.querySelector('#breadcrumb-current');

async function showCourse(id) {
  view.showLoading();
  breadcrumb.textContent = 'Loading…';

  try {
    const course = await courses.getById(id);
    if (!course) {
      view.showNotFound();
      breadcrumb.textContent = 'Not found';
      document.title = 'Course not found | LearnIT';
      return;
    }

    const [instructor, category, courseReviews] = await Promise.all([
      instructors.getById(course.instructorId),
      categories.getById(course.categoryId),
      reviews.list({ courseId: course.id }),
    ]);

    document.title = `${course.title} | LearnIT`;
    breadcrumb.textContent = course.title;
    view.render({
      course,
      instructor,
      categoryName: category?.name ?? '',
      reviews: courseReviews.items,
    });
  } catch (error) {
    view.showError(error.message);
    breadcrumb.textContent = 'Error';
  }
}

new HashRouter({ fallback: '/item/1' })
  .on('/item/:id', ({ id }) => showCourse(id))
  .start();