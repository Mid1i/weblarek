import { Component } from '../base/Component';
import type { IEvents } from '../base/Events';
import type { ModalCloseSource } from '../../types';
import { ensureElement } from '../../utils/utils';

const activeClass = 'modal_active';

export class Modal extends Component<{ content: HTMLElement }> {
    private readonly contentElement: HTMLElement;
    private readonly closeButton: HTMLButtonElement;

    constructor(container: HTMLElement, private readonly events: IEvents) {
        super(container);

        this.contentElement = ensureElement('.modal__content', container);
        this.closeButton = ensureElement<HTMLButtonElement>('.modal__close', container);

        this.closeButton.addEventListener('click', () => this.requestClose('button'));
        
        container.addEventListener('click', event => {
            if (event.target !== container) return;
            this.requestClose('overlay');
        });
    }

    set content(element: HTMLElement) {
        this.contentElement.replaceChildren(element);
    }

    open(): void {
        this.container.classList.add(activeClass);
    }

    close(): void {
        this.container.classList.remove(activeClass);
        this.contentElement.replaceChildren();
    }

    private requestClose(source: ModalCloseSource): void {
        this.events.emit('modal:close-request', { source });
    }
}
