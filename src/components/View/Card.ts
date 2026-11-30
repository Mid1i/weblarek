import { Component } from '../base/Component';
import type { IEvents } from '../base/Events';
import type { IProduct, CardData, ProductId } from '../../types';
import { ensureElement } from '../../utils/utils';
import { formatPrice } from './formatting';

export abstract class Card<T extends CardData> extends Component<T> {
    private readonly titleElement: HTMLElement;
    private readonly priceElement: HTMLElement;

    protected constructor(container: HTMLElement, private readonly events: IEvents) {
        super(container);
        this.titleElement = ensureElement('.card__title', container);
        this.priceElement = ensureElement('.card__price', container);
    }

    set id(value: ProductId) {
        this.container.dataset.productId = value;
    }

    set title(value: string) {
        this.titleElement.textContent = value;
    }

    set price(value: IProduct['price']) {
        this.priceElement.textContent = value === null ? 'Бесценно' : formatPrice(value);
    }

    protected bindAction(button: HTMLButtonElement, eventName: string): void {
        button.addEventListener('click', () => {
            const id = this.container.dataset.productId;
            if (!id) return;
            
            this.events.emit(eventName, { id });
        });
    }
}
