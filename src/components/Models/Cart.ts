import type { IProduct } from '../../types'
import type { IEvents } from '../base/Events'

export class Cart {
    private items: IProduct[] = [];

    constructor(private readonly events: IEvents) {}

    getItems(): IProduct[] {
        return [...this.items];
    }

    addItem(product: IProduct): void {
        if (product.price === null || this.hasItem(product.id)) {
            return;
        }

        this.items.push(product);
        this.events.emit('cart:changed');
    }

    removeItem(product: IProduct): void {
        const index = this.items.findIndex(item => item.id === product.id);
        if (index === -1) return;

        this.items.splice(index, 1);
        this.events.emit('cart:changed');
    }

    clear(): void {
        if (!this.items.length) return;

        this.items = [];
        this.events.emit('cart:changed');
    }

    getTotal(): number {
        return this.items.reduce((total, item) => total + (item.price ?? 0), 0);
    }

    getCount(): number {
        return this.items.length;
    }

    hasItem(id: string): boolean {
        return this.items.some(item => item.id === id);
    }
}
