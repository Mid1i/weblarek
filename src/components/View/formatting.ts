import { categoryMap } from '../../utils/constants';

const categoryClasses = Object.values(categoryMap);

export function renderCategory(element: HTMLElement, category: string): void {
    element.textContent = category;
    element.classList.remove(...categoryClasses);

    if (!Object.hasOwn(categoryMap, category)) return;
    element.classList.add(categoryMap[category as keyof typeof categoryMap]);
}

export function formatPrice(value: number): string {
    return `${value} синапсов`;
}
