import type { ModalScreen } from '../../types';
import type { IEvents } from '../base/Events';

export class AppState {
    private activeModal: ModalScreen | null = null;
    private submittingOrder = false;
    private orderError = '';

    constructor(private readonly events: IEvents) {}

    getActiveModal(): ModalScreen | null {
        return this.activeModal;
    }

    setActiveModal(screen: ModalScreen | null): void {
        if (this.activeModal === screen) return;

        this.activeModal = screen;
        this.events.emit('app:modal-changed');
    }

    isSubmittingOrder(): boolean {
        return this.submittingOrder;
    }

    getOrderError(): string {
        return this.orderError;
    }

    setOrderSubmission(submitting: boolean, error = ''): void {
        if (this.submittingOrder === submitting && this.orderError === error) return;

        this.submittingOrder = submitting;
        this.orderError = error;
        this.events.emit('app:submission-changed');
    }
}
