import { ensureElement } from '../../utils/utils';
import { Card } from './Card';
import type { BasketCardData } from '../../types';

export class BasketCard extends Card<BasketCardData> {
    private readonly indexElement: HTMLElement;
    private readonly removeButton: HTMLButtonElement;

    constructor(container: HTMLLIElement, onRemove: () => void) {
        super(container);

        this.indexElement = ensureElement('.basket__item-index', container);
        this.removeButton = ensureElement<HTMLButtonElement>('.basket__item-delete', container);

        this.removeButton.addEventListener('click', onRemove);
    }

    set index(value: number) {
        this.indexElement.textContent = String(value);
    }
}
