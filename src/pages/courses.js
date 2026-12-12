import '../../styles/scss/main.scss';
import { ItemService } from '../api/ItemService.js';
import { HashRouter } from '../router/HashRouter.js';
import { ListView } from '../ui/ListView.js';
import { Paginator } from '../ui/Paginator.js';
import { debounce } from '../utils/dom.js';

const PAGE_SIZE = 6;
const DEFAULT_SORT = 'title';
const SORTS = {
  title: { _sort: 'title', _order: 'asc' },
  'price-asc': { _sort: 'price', _order: 'asc' },
  'price-desc': { _sort: 'price', _order: 'desc' },
  rating: { _sort: 'rating', _order: 'desc' },
};

const courses = new ItemService('courses');
const categories = new ItemService('categories');
const instructors = new ItemService('instructors');

const form = document.querySelector('#filters-form');
const searchInput = document.querySelector('#search');
const controls = {
  category: document.querySelector('#category'),
  level: document.querySelector('#level'),
  price: document.querySelector('#price'),
  sort: document.querySelector('#sort'),
};
const view = new ListView(document.querySelector('#course-grid'), document.querySelector('#status'));
const paginator = new Paginator(document.querySelector('#pagination'), (page) => update({ page }));

let lookup = null;

function readState() {
  const params = new URLSearchParams(window.location.search);
  return {
    q: params.get('q') ?? '',
    category: params.get('category') ?? '',
    level: params.get('level') ?? '',
    price: params.get('price') ?? '',
    sort: params.get('sort') ?? DEFAULT_SORT,
    page: Number(params.get('page')) || 1,
  };
}

function writeState(state) {
  const params = new URLSearchParams();
  Object.entries(state).forEach(([key, value]) => {
    const isDefault = (key === 'page' && value === 1) || (key === 'sort' && value === DEFAULT_SORT);
    if (value !== '' && !isDefault) params.set(key, String(value));
  });
  const query = params.toString();
  const url = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`;
  window.history.replaceState(null, '', url);
}

function toQuery(state) {
  const query = {
    _page: state.page,
    _limit: PAGE_SIZE,
    ...(SORTS[state.sort] ?? SORTS[DEFAULT_SORT]),
  };
  if (state.q) query.q = state.q;
  if (state.category) query.categoryId = state.category;
  if (state.level) query.level = state.level;
  if (state.price === 'free') query.price = 0;
  if (state.price === 'paid') query.price_gt = 0;
  return query;
}

function update(partial) {
  writeState({ ...readState(), ...partial });
  return render();
}

function syncControls(state) {
  searchInput.value = state.q;
  controls.category.value = state.category;
  controls.level.value = state.level;
  controls.price.value = state.price;
  controls.sort.value = state.sort;
}

async function render() {
  const state = readState();
  view.showLoading();

  try {
    const { items, total } = await courses.list(toQuery(state));
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

    // The page number can be stale after a filter change, so go back to page 1
    if (state.page > totalPages) return update({ page: 1 });

    if (items.length === 0) {
      view.showEmpty();
    } else {
      view.render(items, lookup);
    }
    paginator.render({ page: state.page, totalPages });
  } catch (error) {
    view.showError(error.message);
  }
}

async function loadLookup() {
  const [categoryList, instructorList] = await Promise.all([categories.list(), instructors.list()]);
  return {
    categories: new Map(categoryList.items.map((category) => [category.id, category.name])),
    instructors: new Map(instructorList.items.map((instructor) => [instructor.id, instructor.name])),
  };
}

function bindEvents() {
  form.addEventListener('submit', (event) => event.preventDefault());

  searchInput.addEventListener(
    'input',
    debounce(() => update({ q: searchInput.value.trim(), page: 1 }), 300),
  );

  Object.entries(controls).forEach(([key, element]) => {
    element.addEventListener('change', () => update({ [key]: element.value, page: 1 }));
  });
}

async function init() {
  view.showLoading();
  try {
    lookup = await loadLookup();
  } catch (error) {
    view.showError(error.message);
    return;
  }

  syncControls(readState());
  bindEvents();

  new HashRouter({ fallback: '/list' })
    .on('/list', () => render())
    .start();
}

init();
