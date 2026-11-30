import { Component } from '../base/Component';
import type { IEvents } from '../base/Events';
import { ensureElement } from '../../utils/utils';

export class Header extends Component<{ counter: number }> {
    private readonly basketButton: HTMLButtonElement;
    private readonly counterElement: HTMLElement;

    constructor(container: HTMLElement, private readonly events: IEvents) {
        super(container);
        
        this.basketButton = ensureElement<HTMLButtonElement>('.header__basket', container);
        this.counterElement = ensureElement('.header__basket-counter', container);

        this.basketButton.addEventListener('click', () => this.events.emit('header:basket-open'));
    }

    set counter(value: number) {
        this.counterElement.textContent = String(value);
    }
}
