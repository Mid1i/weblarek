import type { IEvents } from '../base/Events';
import type { BuyerErrors, IBuyer } from '../../types';

export class Buyer {
    private payment: IBuyer['payment'] = '';
    private address = '';
    private phone = '';
    private email = '';

    constructor(private readonly events: IEvents) {}

    setData({
        payment = this.payment,
        address = this.address,
        phone = this.phone,
        email = this.email,
    }: Partial<IBuyer>): void {
        if (
            payment === this.payment &&
            address === this.address &&
            phone === this.phone &&
            email === this.email
        ) {
            return;
        }

        this.payment = payment;
        this.address = address;
        this.phone = phone;
        this.email = email;
        this.events.emit('buyer:changed');
    }

    getData(): IBuyer {
        return {
            payment: this.payment,
            address: this.address,
            phone: this.phone,
            email: this.email,
        };
    }

    clear(): void {
        if (Object.values(this.getData()).every(value => value === '')) {
            this.events.emit('buyer:changed');
            return;
        }

        this.setData({ payment: '', address: '', phone: '', email: '' });
    }

    validate(): BuyerErrors {
        const errors: BuyerErrors = {};

        if (!this.payment) {
            errors.payment = 'Выберите способ оплаты';
        }

        if (!this.address.trim()) {
            errors.address = 'Укажите адрес доставки';
        }

        if (!this.email.trim()) {
            errors.email = 'Укажите электронную почту';
        }

        if (!this.phone.trim()) {
            errors.phone = 'Укажите телефон';
        }

        return errors;
    }
}
