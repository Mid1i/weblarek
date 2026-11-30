import type { IEvents } from '../base/Events';
import { ensureElement } from '../../utils/utils';
import { Card } from './Card';
import type { BasketCardData } from '../../types';

export class BasketCard extends Card<BasketCardData> {
    private readonly indexElement: HTMLElement;
    private readonly removeButton: HTMLButtonElement;

    constructor(container: HTMLLIElement, events: IEvents) {
        super(container, events);
        this.indexElement = ensureElement('.basket__item-index', container);
        this.removeButton = ensureElement<HTMLButtonElement>('.basket__item-delete', container);

        this.bindAction(this.removeButton, 'basket-card:remove');
    }

    set index(value: number) {
        this.indexElement.textContent = String(value);
    }
}
