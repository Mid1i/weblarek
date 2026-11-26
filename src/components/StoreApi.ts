import type { IApi, IOrderRequest, IOrderResponse, IProductListResponse } from '../types';

export class StoreApi {
    constructor(private readonly api: IApi) {}

    getProducts(): Promise<IProductListResponse> {
        return this.api.get<IProductListResponse>('/product/');
    }

    submitOrder(order: IOrderRequest): Promise<IOrderResponse> {
        return this.api.post<IOrderResponse>('/order/', order);
    }
}
