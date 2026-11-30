import type { IEvents } from '../base/Events';
import type { IBuyer, TPayment, OrderFormData } from '../../types';
import { ensureElement } from '../../utils/utils';
import { Form } from './Form';

const paymentMethods = ['card', 'cash'] as const satisfies readonly TPayment[];
const activePaymentClass = 'button_alt-active';

export class OrderForm extends Form<OrderFormData> {
    private readonly addressInput: HTMLInputElement;
    private readonly paymentButtons: Record<TPayment, HTMLButtonElement>;

    constructor(container: HTMLFormElement, events: IEvents) {
        super(container, events);

        this.addressInput = ensureElement<HTMLInputElement>('[name="address"]', container);
        this.paymentButtons = {
            card: ensureElement<HTMLButtonElement>('button[name="card"]', container),
            cash: ensureElement<HTMLButtonElement>('button[name="cash"]', container),
        };

        for (const payment of paymentMethods) {
            this.paymentButtons[payment].addEventListener('click', () => {
                this.events.emit('order:payment-select', { payment });
            });
        }
    }

    set address(value: IBuyer['address']) {
        this.addressInput.value = value;
    }

    set payment(value: IBuyer['payment']) {
        for (const method of paymentMethods) {
            const selected = method === value;
            const button = this.paymentButtons[method];
            button.classList.toggle(activePaymentClass, selected);
            button.setAttribute('aria-pressed', String(selected));
        }
    }

    protected handleInput(input: HTMLInputElement): void {
        if (input !== this.addressInput) return;
        this.events.emit('order:address-change', { address: input.value });
    }

    protected handleSubmit(): void {
        this.events.emit('order:submit');
    }
}
