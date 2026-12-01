export type ApiPostMethods = 'POST' | 'PUT' | 'DELETE';

export interface IApi {
    get<T extends object>(uri: string): Promise<T>;
    post<T extends object>(uri: string, data: object, method?: ApiPostMethods): Promise<T>;
}

export type TPayment = 'card' | 'cash';

export interface IProduct {
    id: string;
    description: string;
    image: string;
    title: string;
    category: string;
    price: number | null;
}

export interface IBuyer {
    payment: TPayment | '';
    email: string;
    phone: string;
    address: string;
}

export type BuyerErrors = Partial<Record<keyof IBuyer, string>>;

export interface IProductListResponse {
    total: number;
    items: IProduct[];
}

export interface IOrderRequest extends IBuyer {
    total: number;
    items: IProduct['id'][];
}

export interface IOrderResponse {
    id: string;
    total: number;
}

export type ProductId = IProduct['id'];
export type CardData = Pick<IProduct, 'title' | 'price'>;
export type CatalogCardData = CardData & Pick<IProduct, 'category'> & { imageUrl: string };
export type PreviewCardData = CatalogCardData & Pick<IProduct, 'description'> & {
    actionLabel: string;
    actionDisabled: boolean;
};
export type BasketCardData = CardData & { index: number };

export type FormState = { valid: boolean; errors: string[] };
export type OrderFormData = FormState & Pick<IBuyer, 'payment' | 'address'>;
export type ContactsFormData = FormState & Pick<IBuyer, 'email' | 'phone'>;

export type BasketViewData = { items: HTMLElement[]; total: number; checkoutEnabled: boolean };
export type ModalCloseSource = 'button' | 'overlay';
export type ModalScreen = 'preview' | 'basket' | 'order' | 'contacts' | 'success';
export type ProductEvent = { id: ProductId };
export type ContactField = keyof Pick<IBuyer, 'email' | 'phone'>;
