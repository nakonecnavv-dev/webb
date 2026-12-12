export class Paginator {
  #container;
  #onChange;

  constructor(container, onChange) {
    this.#container = container;
    this.#onChange = onChange;

    this.#container.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-page]');
      if (!button || button.disabled) return;
      this.#onChange(Number(button.dataset.page));
    });
  }

  render({ page, totalPages }) {
    if (totalPages <= 1) {
      this.#container.replaceChildren();
      return;
    }

    const buttons = [this.#button(page - 1, 'Previous page', 'Previous', page === 1)];
    for (let index = 1; index <= totalPages; index += 1) {
      buttons.push(this.#button(index, `Page ${index}`, String(index), false, index === page));
    }
    buttons.push(this.#button(page + 1, 'Next page', 'Next', page === totalPages));

    const list = document.createElement('ul');
    list.className = 'pagination__list';
    buttons.forEach((button) => {
      const item = document.createElement('li');
      item.className = 'pagination__item';
      item.append(button);
      list.append(item);
    });
    this.#container.replaceChildren(list);
  }

  #button(page, label, text, disabled, current = false) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'pagination__button';
    button.dataset.page = String(page);
    button.textContent = text;
    button.setAttribute('aria-label', label);
    button.disabled = disabled;
    if (current) {
      button.classList.add('pagination__button--current');
      button.setAttribute('aria-current', 'page');
    }
    return button;
  }
}