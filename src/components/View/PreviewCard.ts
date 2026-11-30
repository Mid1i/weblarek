import type { IEvents } from '../base/Events';
import type { IProduct, PreviewCardData } from '../../types';
import { ensureElement } from '../../utils/utils';
import { Card } from './Card';
import { renderCategory } from './formatting';

export class PreviewCard extends Card<PreviewCardData> {
    private readonly categoryElement: HTMLElement;
    private readonly imageElement: HTMLImageElement;
    private readonly descriptionElement: HTMLElement;
    private readonly actionButton: HTMLButtonElement;

    constructor(container: HTMLElement, events: IEvents) {
        super(container, events);
        
        this.categoryElement = ensureElement('.card__category', container);
        this.imageElement = ensureElement<HTMLImageElement>('.card__image', container);
        this.descriptionElement = ensureElement('.card__text', container);
        this.actionButton = ensureElement<HTMLButtonElement>('.card__button', container);

        this.bindAction(this.actionButton, 'preview-card:action');
    }

    set category(value: IProduct['category']) {
        renderCategory(this.categoryElement, value);
    }

    set imageUrl(value: string) {
        this.setImage(this.imageElement, value);
    }

    set description(value: string) {
        this.descriptionElement.textContent = value;
    }

    set actionLabel(value: string) {
        this.actionButton.textContent = value;
    }

    set actionDisabled(value: boolean) {
        this.actionButton.disabled = value;
    }
}
