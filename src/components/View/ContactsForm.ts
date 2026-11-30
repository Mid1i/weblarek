import type { IEvents } from '../base/Events';
import type { IBuyer, ContactsFormData } from '../../types';
import { ensureElement } from '../../utils/utils';
import { Form } from './Form';

export class ContactsForm extends Form<ContactsFormData> {
    private readonly emailInput: HTMLInputElement;
    private readonly phoneInput: HTMLInputElement;

    constructor(container: HTMLFormElement, events: IEvents) {
        super(container, events);

        this.emailInput = ensureElement<HTMLInputElement>('[name="email"]', container);
        this.phoneInput = ensureElement<HTMLInputElement>('[name="phone"]', container);
    }

    set email(value: IBuyer['email']) {
        this.emailInput.value = value;
    }

    set phone(value: IBuyer['phone']) {
        this.phoneInput.value = value;
    }

    protected handleInput(input: HTMLInputElement): void {
        if (input !== this.emailInput && input !== this.phoneInput) return;

        const field = input === this.emailInput ? 'email' : 'phone';
        this.events.emit('contacts:change', { field, value: input.value });
    }

    protected handleSubmit(): void {
        this.events.emit('contacts:submit');
    }
}
