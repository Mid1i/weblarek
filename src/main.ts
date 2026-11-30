import './scss/styles.scss';
import { Api } from './components/base/Api';
import { EventEmitter } from './components/base/Events';
import { Buyer } from './components/Models/Buyer';
import { Cart } from './components/Models/Cart';
import { Catalog } from './components/Models/Catalog';
import { StoreApi } from './components/StoreApi';
import { BasketCard } from './components/View/BasketCard';
import { BasketView } from './components/View/BasketView';
import { CatalogCard } from './components/View/CatalogCard';
import { ContactsForm } from './components/View/ContactsForm';
import { Gallery } from './components/View/Gallery';
import { Header } from './components/View/Header';
import { Modal } from './components/View/Modal';
import { OrderForm } from './components/View/OrderForm';
import { OrderSuccess } from './components/View/OrderSuccess';
import { PreviewCard } from './components/View/PreviewCard';
import type {
    CatalogCardData,
    ContactField,
    FormState,
    IBuyer,
    IOrderRequest,
    IOrderResponse,
    IProduct,
    ModalScreen,
    ProductEvent,
    TPayment,
} from './types';
import { API_URL, CDN_URL } from './utils/constants';
import { cloneTemplate, ensureElement } from './utils/utils';

const orderFields = ['payment', 'address'] as const;
const contactFields = ['email', 'phone'] as const;

const events = new EventEmitter();
const catalog = new Catalog(events);
const cart = new Cart(events);
const buyer = new Buyer(events);
const storeApi = new StoreApi(new Api(API_URL));

const gallery = new Gallery(ensureElement('.gallery'));
const header = new Header(ensureElement('.header'), events);
const modal = new Modal(ensureElement('#modal-container'), events);
const preview = new PreviewCard(cloneTemplate<HTMLDivElement>('#card-preview'), events);
const basket = new BasketView(cloneTemplate<HTMLDivElement>('#basket'), events);
const orderForm = new OrderForm(cloneTemplate<HTMLFormElement>('#order'), events);
const contactsForm = new ContactsForm(cloneTemplate<HTMLFormElement>('#contacts'), events);
const success = new OrderSuccess(cloneTemplate<HTMLDivElement>('#success'), events);

let activeModal: ModalScreen | null = null;
let submittingOrder = false;

function openModal(screen: ModalScreen, content: HTMLElement): void {
    activeModal = screen;
    modal.render({ content });
    modal.open();
}

function closeModal(): void {
    const wasPreview = activeModal === 'preview';
    activeModal = null;
    modal.close();

    if (wasPreview) catalog.setSelectedProduct(null);
}

function getCardData({ id, title, price, category, image }: IProduct): CatalogCardData {
    return { id, title, price, category, imageUrl: `${CDN_URL}/${image.replace(/^\/+/, '')}` };
}

function renderBasket(): HTMLElement {
    const items = cart.getItems().map(({ id, title, price }, index) => {
        const row = new BasketCard(cloneTemplate<HTMLLIElement>('#card-basket'), events);
        return row.render({ id, title, price, index: index + 1 });
    });

    return basket.render({ items, total: cart.getTotal() });
}

function getFormState(fields: readonly (keyof IBuyer)[]): FormState {
    const validation = buyer.validate();
    const errors = fields.flatMap(field => validation[field] ?? []);

    return { valid: errors.length === 0, errors };
}

function renderOrder(): HTMLElement {
    const { payment, address } = buyer.getData();

    return orderForm.render({ payment, address, ...getFormState(orderFields) });
}

function renderContacts(submissionError?: string): HTMLElement {
    const { email, phone } = buyer.getData();
    const { valid, errors } = getFormState(contactFields);

    if (submissionError) errors.push(submissionError);

    return contactsForm.render({ email, phone, valid, errors });
}

events.on('catalog:changed', () => {
    const items = catalog.getProducts().map(product => {
        const card = new CatalogCard(cloneTemplate<HTMLButtonElement>('#card-catalog'), events);
        return card.render(getCardData(product));
    });

    gallery.render({ items });
});

events.on<ProductEvent>('catalog-card:select', ({ id }) => {
    const product = catalog.getProduct(id);

    if (product && !submittingOrder) catalog.setSelectedProduct(product);
});

events.on('catalog:selection-changed', () => {
    const product = catalog.getSelectedProduct();
    if (!product) return;

    const actionDisabled = product.price === null;
    const actionLabel = actionDisabled
        ? 'Недоступно'
        : cart.hasItem(product.id) ? 'Удалить из корзины' : 'Купить';

    openModal('preview', preview.render({
        ...getCardData(product),
        description: product.description,
        actionLabel,
        actionDisabled,
    }));
});

events.on<ProductEvent>('preview-card:action', ({ id }) => {
    const product = catalog.getSelectedProduct();

    if (activeModal !== 'preview' || product?.id !== id || product.price === null) return;

    if (cart.hasItem(id)) cart.removeItem(product);
    else cart.addItem(product);

    closeModal();
});

events.on('header:basket-open', () => {
    if (!submittingOrder) openModal('basket', renderBasket());
});

events.on('cart:changed', () => {
    header.render({ counter: cart.getCount() });

    if (activeModal === 'basket') renderBasket();
});

events.on<ProductEvent>('basket-card:remove', ({ id }) => {
    const product = cart.getItems().find(item => item.id === id);

    if (activeModal === 'basket' && product) cart.removeItem(product);
});

events.on('modal:close-request', closeModal);

events.on('basket:checkout', () => {
    if (activeModal === 'basket' && cart.getCount() > 0) openModal('order', renderOrder());
});

events.on<{ payment: TPayment }>('order:payment-select', ({ payment }) => {
    if (activeModal === 'order') buyer.setData({ payment });
});

events.on<{ address: IBuyer['address'] }>('order:address-change', ({ address }) => {
    if (activeModal === 'order') buyer.setData({ address });
});

events.on<{ field: ContactField; value: string }>('contacts:change', ({ field, value }) => {
    if (activeModal === 'contacts') buyer.setData({ [field]: value });
});

events.on('buyer:changed', () => {
    if (activeModal === 'order') {
        renderOrder();
        return;
    }

    if (activeModal === 'contacts') {
        renderContacts();
    }
});

events.on('order:submit', () => {
    if (activeModal === 'order' && getFormState(orderFields).valid) {
        openModal('contacts', renderContacts());
    }
});

events.on('contacts:submit', async () => {
    if (
        activeModal !== 'contacts' ||
        submittingOrder ||
        cart.getCount() === 0 ||
        Object.keys(buyer.validate()).length > 0
    ) {
        return;
    }

    const order: IOrderRequest = {
        ...buyer.getData(),
        items: cart.getItems().map(({ id }) => id),
        total: cart.getTotal(),
    };

    submittingOrder = true;
    let confirmation: IOrderResponse;

    try {
        confirmation = await storeApi.submitOrder(order);
    } catch (error: unknown) {
        console.error('Failed to submit order', error);
        if (activeModal !== 'contacts') return;

        openModal('contacts', renderContacts('Не удалось оформить заказ. Попробуйте ещё раз.'));
        return;
    } finally {
        submittingOrder = false;
    }

    openModal('success', success.render({ total: confirmation.total }));
    cart.clear();
    buyer.clear();
});

events.on('order-success:continue', closeModal);

void storeApi.getProducts()
    .then(({ items }) => catalog.setProducts(items))
    .catch((error: unknown) => {
        console.error('Failed to load catalog from API', error);
    });
