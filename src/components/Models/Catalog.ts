import type { IEvents } from '../base/Events';
import type { IProduct } from '../../types';

export class Catalog {
    private products: IProduct[] = [];
    private selectedProduct: IProduct | null = null;

    constructor(private readonly events: IEvents) {}

    setProducts(products: IProduct[]): void {
        this.products = [...products];
        this.events.emit('catalog:changed');
    }

    getProducts(): IProduct[] {
        return [...this.products];
    }

    getProduct(id: string): IProduct | undefined {
        return this.products.find(product => product.id === id);
    }

    setSelectedProduct(product: IProduct | null): void {
        if (this.selectedProduct === product) return;

        this.selectedProduct = product;
        this.events.emit('catalog:selection-changed');
    }

    getSelectedProduct(): IProduct | null {
        return this.selectedProduct;
    }
}
