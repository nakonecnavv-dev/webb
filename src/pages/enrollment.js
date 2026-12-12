import '../../styles/scss/main.scss';
import { ItemService } from '../api/ItemService.js';
import { escapeHtml, formatPrice } from '../utils/dom.js';

const DRAFT_KEY = 'learnit:enrollment-draft';
const DRAFT_FIELDS = ['fullName', 'email', 'phone', 'course', 'comment'];

const courses = new ItemService('courses');
const enrollments = new ItemService('enrollments');

const form = document.querySelector('#enroll-form');
const courseSelect = form.elements.course;
const submitButton = form.querySelector('button[type="submit"]');
const summaryCourse = document.querySelector('#summary-course');
const summaryTotal = document.querySelector('#summary-total');
const summaryBack = document.querySelector('#summary-back');
const status = document.querySelector('#form-status');

const FIELD_RULES = {
  fullName: {
    pattern: /^[\p{L}][\p{L}\s'-]{1,59}$/u,
    message: 'Use 2 to 60 letters, spaces, apostrophes or hyphens.',
  },
  phone: {
    pattern: /^\+?[0-9\s()-]{7,15}$/,
    message: 'Use 7 to 15 digits. A leading + is allowed.',
  },
};

let coursesById = new Map();

function setStatus(text, state) {
  status.textContent = text;
  status.dataset.state = state;
}
 
function validateField(input) {
  input.setCustomValidity('');
  const rule = FIELD_RULES[input.name];
  if (rule && input.value.trim() && !rule.pattern.test(input.value.trim())) {
    input.setCustomValidity(rule.message);
  }
}

function updateSummary() {
  const course = coursesById.get(courseSelect.value);
  summaryCourse.textContent = course ? course.title : 'Select a course';
  summaryTotal.textContent = course ? `Total: ${formatPrice(course.price)}` : '';
  summaryBack.href = course ? `course-details.html#/item/${course.id}` : 'courses.html';
}

function saveDraft() {
  try {
    const draft = {};
    DRAFT_FIELDS.forEach((name) => {
      draft[name] = form.elements[name].value;
    });
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // Ignore storage errors
  }
}

function restoreDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return;
    const draft = JSON.parse(raw);
    DRAFT_FIELDS.forEach((name) => {
      if (typeof draft[name] === 'string') form.elements[name].value = draft[name];
    });
  } catch {
    localStorage.removeItem(DRAFT_KEY);
  }
}

async function loadCourses() {
  const { items } = await courses.list({ _limit: 100, _sort: 'title', _order: 'asc' });
  coursesById = new Map(items.map((course) => [String(course.id), course]));
  courseSelect.innerHTML = items
    .map((course) => `<option value="${escapeHtml(course.id)}">${escapeHtml(course.title)}</option>`)
    .join('');
}

async function handleSubmit(event) {
  event.preventDefault();

  ['fullName', 'phone'].forEach((name) => validateField(form.elements[name]));
  if (!form.reportValidity()) return;

  const course = coursesById.get(courseSelect.value);
  if (!course) return;

  submitButton.disabled = true;
  setStatus('Sending your enrollment…', 'loading');

  try {
    await enrollments.create({
      courseId: course.id,
      fullName: form.elements.fullName.value.trim(),
      email: form.elements.email.value.trim(),
      phone: form.elements.phone.value.trim(),
      payment: form.elements.payment.value,
      comment: form.elements.comment.value.trim(),
      createdAt: new Date().toISOString(),
    });

    form.reset();
    localStorage.removeItem(DRAFT_KEY);
    courseSelect.value = String(course.id);
    updateSummary();
    setStatus('Thank you! Your place is reserved.', 'success');
  } catch (error) {
    setStatus(`Could not send the enrollment. ${error.message}`, 'error');
  } finally {
    submitButton.disabled = false;
  }
}

async function init() {
  setStatus('Loading courses…', 'loading');
  submitButton.disabled = true;

  try {
    await loadCourses();
  } catch (error) {
    setStatus(`Could not load courses. ${error.message}`, 'error');
    return;
  }

  restoreDraft();
  const requested = new URLSearchParams(window.location.search).get('course');
  if (requested && coursesById.has(requested)) courseSelect.value = requested;

  updateSummary();
  setStatus('', '');
  submitButton.disabled = false;

  form.addEventListener('input', (event) => {
    validateField(event.target);
    saveDraft();
  });
  courseSelect.addEventListener('change', () => {
    updateSummary();
    saveDraft();
  });
  form.addEventListener('submit', handleSubmit);
}

init();