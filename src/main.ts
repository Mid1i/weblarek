import './scss/styles.scss';
import { EventEmitter } from './components/base/Events';
import { Catalog } from './components/Models/Catalog';
import { Cart } from './components/Models/Cart';
import { Buyer } from './components/Models/Buyer';
import { apiProducts } from './utils/data';

import { Api } from './components/base/Api';
import { StoreApi } from './components/StoreApi';
import { API_URL } from './utils/constants';

const events = new EventEmitter();
const catalog = new Catalog(events);

if (import.meta.env.DEV) {
    const cart = new Cart(events);
    const buyer = new Buyer(events);

    const [firstProduct, secondProduct, unavailableProduct] = apiProducts.items;

    function check(label: string, passed: boolean, actual: unknown): void {
        if (!passed) {
            throw new Error(`Model check failed: ${label}`);
        }

        console.log(label, actual);
    }

    catalog.setProducts(apiProducts.items);

    const products = catalog.getProducts();
    check('Catalog products', products.length === apiProducts.items.length, products);

    const product = catalog.getProduct(firstProduct.id);
    check('Catalog lookup by ID', product === firstProduct, product);

    const missingProduct = catalog.getProduct('missing');
    check('Missing catalog product', missingProduct === undefined, missingProduct);

    catalog.setSelectedProduct(firstProduct);

    const selected = catalog.getSelectedProduct();
    check('Selected product', selected === firstProduct, selected);

    catalog.setSelectedProduct(null);
    check('Cleared product selection', catalog.getSelectedProduct() === null, catalog.getSelectedProduct());

    cart.addItem(firstProduct);
    cart.addItem(secondProduct);
    cart.addItem(firstProduct);
    cart.addItem(unavailableProduct);

    const cartItems = cart.getItems();

    check('Cart stores every added product',
        cartItems.length === 4 && cartItems[2] === firstProduct && cartItems[3] === unavailableProduct,
        cartItems);

    const containsUnavailableProduct = cart.hasItem(unavailableProduct.id);
    check('Cart lookup by ID', containsUnavailableProduct, containsUnavailableProduct);

    check('Cart item count', cart.getCount() === 4, cart.getCount());

    const expectedCartTotal = 2 * (firstProduct.price ?? 0) + (secondProduct.price ?? 0);
    check('Cart total', cart.getTotal() === expectedCartTotal, cart.getTotal());

    cart.removeItem(firstProduct);

    check('Cart after removing all entries with the same ID',
        !cart.hasItem(firstProduct.id) && cart.getCount() === 2,
        cart.getItems());

    cart.removeItem(firstProduct);
    check('Cart after removing an absent product', cart.getCount() === 2, cart.getItems());

    cart.clear();

    check('Empty cart', cart.getCount() === 0 && cart.getTotal() === 0, cart.getItems());

    const initialErrors = buyer.validate();
    check('Empty checkout errors', Object.keys(initialErrors).length === 4, initialErrors);

    buyer.setData({ payment: 'card', address: '   ' });

    const addressErrors = buyer.validate();
    check('Whitespace address error', Boolean(addressErrors.address), addressErrors);

    buyer.setData({ address: '123 Example Street' });

    const delivery = buyer.getData();
    const contactErrors = buyer.validate();

    check('Partial buyer update preserves payment', delivery.payment === 'card', delivery);
    check('Only contact fields have errors after delivery is filled',
        Boolean(contactErrors.email && contactErrors.phone) && Object.keys(contactErrors).length === 2,
        contactErrors);

    buyer.setData({ email: 'buyer@example.com', phone: '+71234567890' });

    const checkoutErrors = buyer.validate();
    check('Completed checkout errors', Object.keys(checkoutErrors).length === 0, checkoutErrors);

    buyer.clear();

    const clearedBuyer = buyer.getData();
    check('Cleared buyer data', Object.values(clearedBuyer).every(value => value === ''), clearedBuyer);

    console.log('All model checks passed.');
}

const storeApi = new StoreApi(new Api(API_URL));

storeApi.getProducts()
    .then(({ items }) => {
        catalog.setProducts(items);
        console.log('Catalog loaded from API', catalog.getProducts());
    })
    .catch((error: unknown) => {
        console.error('Failed to load catalog from API', error);
    });
