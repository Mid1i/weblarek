import type { IEvents } from '../base/Events';
import type { IProduct, CatalogCardData } from '../../types';
import { ensureElement } from '../../utils/utils';
import { Card } from './Card';
import { renderCategory } from './formatting';

export class CatalogCard extends Card<CatalogCardData> {
    private readonly categoryElement: HTMLElement;
    private readonly imageElement: HTMLImageElement;

    constructor(container: HTMLButtonElement, events: IEvents) {
        super(container, events);
        
        this.categoryElement = ensureElement('.card__category', container);
        this.imageElement = ensureElement<HTMLImageElement>('.card__image', container);

        this.bindAction(container, 'catalog-card:select');
    }

    set category(value: IProduct['category']) {
        renderCategory(this.categoryElement, value);
    }

    set imageUrl(value: string) {
        this.setImage(this.imageElement, value);
    }
}
