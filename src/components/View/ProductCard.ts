import type { CatalogCardData, IProduct } from '../../types';
import { categoryMap } from '../../utils/constants';
import { ensureElement } from '../../utils/utils';
import { Card } from './Card';

const categoryClasses = Object.values(categoryMap);

export abstract class ProductCard<T extends CatalogCardData> extends Card<T> {
    private readonly categoryElement: HTMLElement;
    private readonly imageElement: HTMLImageElement;

    protected constructor(container: HTMLElement) {
        super(container);
        this.categoryElement = ensureElement('.card__category', container);
        this.imageElement = ensureElement<HTMLImageElement>('.card__image', container);
    }

    set category(value: IProduct['category']) {
        this.categoryElement.textContent = value;
        this.categoryElement.classList.remove(...categoryClasses);

        if (Object.hasOwn(categoryMap, value)) {
            this.categoryElement.classList.add(categoryMap[value as keyof typeof categoryMap]);
        }
    }

    set imageUrl(value: string) {
        this.setImage(this.imageElement, value);
    }
}
