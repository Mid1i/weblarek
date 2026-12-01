import type { IEvents } from '../base/Events';
import type { PreviewCardData } from '../../types';
import { ensureElement } from '../../utils/utils';
import { ProductCard } from './ProductCard';

export class PreviewCard extends ProductCard<PreviewCardData> {
    private readonly descriptionElement: HTMLElement;
    private readonly actionButton: HTMLButtonElement;

    constructor(container: HTMLElement, events: IEvents) {
        super(container);

        this.descriptionElement = ensureElement('.card__text', container);
        this.actionButton = ensureElement<HTMLButtonElement>('.card__button', container);

        this.actionButton.addEventListener('click', () => events.emit('preview-card:action'));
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
