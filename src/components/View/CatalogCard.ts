import type { CatalogCardData } from '../../types';
import { ProductCard } from './ProductCard';

export class CatalogCard extends ProductCard<CatalogCardData> {
    constructor(container: HTMLButtonElement, onSelect: () => void) {
        super(container);
        container.addEventListener('click', onSelect);
    }
}
