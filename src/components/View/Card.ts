import { Component } from '../base/Component';
import type { CardData, IProduct } from '../../types';
import { ensureElement } from '../../utils/utils';
import { formatPrice } from './formatting';

export abstract class Card<T extends CardData> extends Component<T> {
    private readonly titleElement: HTMLElement;
    private readonly priceElement: HTMLElement;

    protected constructor(container: HTMLElement) {
        super(container);
        this.titleElement = ensureElement('.card__title', container);
        this.priceElement = ensureElement('.card__price', container);
    }

    set title(value: string) {
        this.titleElement.textContent = value;
    }

    set price(value: IProduct['price']) {
        this.priceElement.textContent = value === null ? 'Бесценно' : formatPrice(value);
    }
}
