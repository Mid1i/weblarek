import './scss/styles.scss';
import { Api } from './components/base/Api';
import { EventEmitter } from './components/base/Events';
import { AppState } from './components/Models/AppState';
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
    BuyerErrors,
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

const notifyCatalogSelection = events.trigger<ProductEvent>('catalog-card:select');
const notifyBasketRemoval = events.trigger<ProductEvent>('basket-card:remove');

const catalog = new Catalog(events);
const cart = new Cart(events);
const buyer = new Buyer(events);
const appState = new AppState(events);
const storeApi = new StoreApi(new Api(API_URL));

const gallery = new Gallery(ensureElement('.gallery'));
const header = new Header(ensureElement('.header'), events);
const modal = new Modal(ensureElement('#modal-container'), events);
const preview = new PreviewCard(cloneTemplate<HTMLDivElement>('#card-preview'), events);
const basket = new BasketView(cloneTemplate<HTMLDivElement>('#basket'), events);
const orderForm = new OrderForm(cloneTemplate<HTMLFormElement>('#order'), events);
const contactsForm = new ContactsForm(cloneTemplate<HTMLFormElement>('#contacts'), events);
const success = new OrderSuccess(cloneTemplate<HTMLDivElement>('#success'), events);

const modalContents = {
    preview,
    basket,
    order: orderForm,
    contacts: contactsForm,
    success,
} satisfies Record<ModalScreen, { render(): HTMLElement }>;

function closeModal(): void {
    const wasPreview = appState.getActiveModal() === 'preview';
    appState.setActiveModal(null);

    if (wasPreview) catalog.setSelectedProduct(null);
}

function getCardData({ title, price, category, image }: IProduct): CatalogCardData {
    return { title, price, category, imageUrl: `${CDN_URL}/${image.replace(/^\/+/, '')}` };
}

function renderBasket(): void {
    const items = cart.getItems().map(({ id, title, price }, index) => {
        const row = new BasketCard(
            cloneTemplate<HTMLLIElement>('#card-basket'),
            () => notifyBasketRemoval({ id }),
        );
        return row.render({ title, price, index: index + 1 });
    });

    basket.render({
        items,
        total: cart.getTotal(),
        checkoutEnabled: cart.getCount() > 0,
    });
}

function getFormState(validation: BuyerErrors, fields: readonly (keyof IBuyer)[]): FormState {
    const errors = fields.flatMap(field => validation[field] ?? []);

    return { valid: errors.length === 0, errors };
}

function renderForms(): void {
    const { payment, address, email, phone } = buyer.getData();
    const validation = buyer.validate();
    const orderState = getFormState(validation, orderFields);
    const contactsState = getFormState(validation, contactFields);
    const orderError = appState.getOrderError();

    orderForm.render({ payment, address, ...orderState });
    contactsForm.render({
        email,
        phone,
        valid: contactsState.valid && !appState.isSubmittingOrder(),
        errors: orderError ? [...contactsState.errors, orderError] : contactsState.errors,
    });
}

events.on('app:modal-changed', () => {
    const screen = appState.getActiveModal();
    if (!screen) {
        modal.close();
        return;
    }

    modal.render({ content: modalContents[screen].render() });
    modal.open();
});

events.on('catalog:changed', () => {
    const items = catalog.getProducts().map(product => {
        const { id } = product;
        const card = new CatalogCard(
            cloneTemplate<HTMLButtonElement>('#card-catalog'),
            () => notifyCatalogSelection({ id }),
        );
        return card.render(getCardData(product));
    });

    gallery.render({ items });
});

events.on<ProductEvent>('catalog-card:select', ({ id }) => {
    const product = catalog.getProduct(id);

    if (product && !appState.isSubmittingOrder()) catalog.setSelectedProduct(product);
});

events.on('catalog:selection-changed', () => {
    const product = catalog.getSelectedProduct();
    if (!product) return;

    const actionDisabled = product.price === null;
    const actionLabel = actionDisabled
        ? 'Недоступно'
        : cart.hasItem(product.id) ? 'Удалить из корзины' : 'Купить';

    preview.render({
        ...getCardData(product),
        description: product.description,
        actionLabel,
        actionDisabled,
    });
    appState.setActiveModal('preview');
});

events.on('preview-card:action', () => {
    const product = catalog.getSelectedProduct();

    if (appState.getActiveModal() !== 'preview' || !product || product.price === null) return;

    if (cart.hasItem(product.id)) cart.removeItem(product);
    else cart.addItem(product);

    closeModal();
});

events.on('header:basket-open', () => {
    if (!appState.isSubmittingOrder()) appState.setActiveModal('basket');
});

events.on('cart:changed', () => {
    header.render({ counter: cart.getCount() });

    renderBasket();
});

events.on<ProductEvent>('basket-card:remove', ({ id }) => {
    const product = cart.getItems().find(item => item.id === id);

    if (appState.getActiveModal() === 'basket' && product) cart.removeItem(product);
});

events.on('modal:close-request', closeModal);

events.on('basket:checkout', () => {
    if (appState.getActiveModal() === 'basket' && cart.getCount() > 0) appState.setActiveModal('order');
});

events.on<{ payment: TPayment }>('order:payment-select', ({ payment }) => {
    if (appState.getActiveModal() === 'order') buyer.setData({ payment });
});

events.on<{ address: IBuyer['address'] }>('order:address-change', ({ address }) => {
    if (appState.getActiveModal() === 'order') buyer.setData({ address });
});

events.on<{ field: ContactField; value: string }>('contacts:change', ({ field, value }) => {
    if (appState.getActiveModal() === 'contacts') buyer.setData({ [field]: value });
});

events.on('buyer:changed', renderForms);
events.on('app:submission-changed', renderForms);

events.on('order:submit', () => {
    if (appState.getActiveModal() === 'order') appState.setActiveModal('contacts');
});

events.on('contacts:submit', async () => {
    if (
        appState.getActiveModal() !== 'contacts' ||
        appState.isSubmittingOrder() ||
        cart.getCount() === 0
    ) {
        return;
    }

    const order: IOrderRequest = {
        ...buyer.getData(),
        items: cart.getItems().map(({ id }) => id),
        total: cart.getTotal(),
    };

    appState.setOrderSubmission(true);
    let confirmation: IOrderResponse;

    try {
        confirmation = await storeApi.submitOrder(order);
    } catch (error: unknown) {
        console.error('Failed to submit order', error);
        appState.setOrderSubmission(false, 'Не удалось оформить заказ. Попробуйте ещё раз.');
        return;
    }

    success.render({ total: confirmation.total });
    appState.setActiveModal('success');
    cart.clear();
    buyer.clear();
    appState.setOrderSubmission(false);
});

events.on('order-success:continue', closeModal);

cart.clear();
buyer.clear();

void storeApi.getProducts()
    .then(({ items }) => catalog.setProducts(items))
    .catch((error: unknown) => {
        console.error('Failed to load catalog from API', error);
    });
