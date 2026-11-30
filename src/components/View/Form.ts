import { Component } from '../base/Component';
import type { IEvents } from '../base/Events';
import { ensureElement } from '../../utils/utils';
import type { FormState } from '../../types';

export abstract class Form<T extends FormState> extends Component<T> {
    private readonly submitButton: HTMLButtonElement;
    private readonly errorsElement: HTMLElement;

    protected constructor(container: HTMLFormElement, protected readonly events: IEvents) {
        super(container);
        
        this.submitButton = ensureElement<HTMLButtonElement>('[type="submit"]', container);
        this.errorsElement = ensureElement('.form__errors', container);

        container.addEventListener('input', event => {
            if (!(event.target instanceof HTMLInputElement)) return;
            this.handleInput(event.target);
        });

        container.addEventListener('submit', event => {
            event.preventDefault();
            
            if (this.submitButton.disabled) return;
            this.handleSubmit();
        });
    }

    set valid(value: boolean) {
        this.submitButton.disabled = !value;
    }

    set errors(messages: string[]) {
        this.errorsElement.textContent = messages.join('. ');
    }

    protected abstract handleInput(input: HTMLInputElement): void;

    protected abstract handleSubmit(): void;
}
