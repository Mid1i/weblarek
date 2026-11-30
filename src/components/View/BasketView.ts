import { Component } from '../base/Component';
import type { IEvents } from '../base/Events';
import type { BasketViewData } from '../../types';
import { ensureElement } from '../../utils/utils';
import { formatPrice } from './formatting';

export class BasketView extends Component<BasketViewData> {
    private readonly list: HTMLUListElement;
    private readonly totalElement: HTMLElement;
    private readonly checkoutButton: HTMLButtonElement;

    constructor(container: HTMLElement, private readonly events: IEvents) {
        super(container);

        this.list = ensureElement<HTMLUListElement>('.basket__list', container);
        this.totalElement = ensureElement('.basket__price', container);
        this.checkoutButton = ensureElement<HTMLButtonElement>('.basket__button', container);
        
        this.checkoutButton.disabled = this.list.childElementCount === 0;

        this.checkoutButton.addEventListener('click', () => this.events.emit('basket:checkout'));
    }

    set items(elements: HTMLElement[]) {
        this.list.replaceChildren(...elements);
        this.checkoutButton.disabled = elements.length === 0;
    }

    set total(value: number) {
        this.totalElement.textContent = formatPrice(value);
    }
}
