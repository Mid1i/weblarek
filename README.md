# Проектная работа "Веб-ларек"

Стек: HTML, SCSS, TS, Vite

Структура проекта:
- src/ — исходные файлы проекта
- src/components/ — классы приложения на TypeScript
- src/components/base/ — базовый компонент, клиент HTTP и брокер событий
- src/components/Models/ — модели каталога, корзины, покупателя и состояния интерфейса
- src/components/View/ — компоненты представления

Важные файлы:
- index.html — HTML-файл главной страницы
- src/types/index.ts — файл с типами
- src/main.ts — точка входа приложения
- src/scss/styles.scss — корневой файл стилей
- src/utils/constants.ts — файл с константами
- src/utils/utils.ts — файл с утилитами
- src/utils/data.ts — демонстрационный набор товаров из стартового проекта

## Установка и запуск

Перед первым запуском скопируйте `.env.example` в `.env` в корне проекта. Переменная `VITE_API_ORIGIN` задаёт адрес сервера для загрузки каталога.

Для установки и запуска проекта необходимо выполнить команды

```
npm install
npm run dev
```

или

```
yarn
yarn dev
```
## Сборка

```
npm run build
```

или

```
yarn build
```
# Интернет-магазин «Web-Larёk»

«Web-Larёk» — учебный интернет-магазин товаров для веб-разработчиков. Приложение загружает каталог с сервера и отображает товары на главной странице. Покупатель может открыть карточку товара, изменить содержимое корзины и оформить заказ через две формы.

## Архитектура приложения

Проект строится по архитектуре MVP (Model–View–Presenter). В этой архитектуре модель управляет данными, представление отображает их и принимает действия пользователя, а презентер координирует работу модели и представления. Модели и представления отправляют события через интерфейс `IEvents`. Для карточек витрины и строк корзины используются переданные при создании обработчики. Презентер в `main.ts` подписывается на события и связывает модели, представления и API.

Слой коммуникации обращается к серверу через `StoreApi`. Модели работают со своими данными независимо от сетевого клиента и DOM.

### Базовый код

#### Класс `Component<T>`

Абстрактный базовый класс компонентов интерфейса. Параметр типа `T` описывает данные, которые можно передать в `render`.

**Конструктор**

- `protected constructor(container: HTMLElement)` принимает корневой DOM-элемент компонента.

**Поля**

- `protected readonly container: HTMLElement` хранит корневой DOM-элемент.

**Методы**

- `render(data?: Partial<T>): HTMLElement` присваивает переданные свойства экземпляру компонента и возвращает его корневой элемент.
- `protected setImage(element: HTMLImageElement, src: string, alt?: string): void` задаёт адрес изображения и обновляет альтернативный текст, если передано непустое значение `alt`.

#### Класс `Api`

Базовый HTTP-клиент на основе `fetch`.

**Конструктор**

- `constructor(baseUrl: string, options: RequestInit = {})` принимает базовый адрес и использует `options.headers` для дополнения или переопределения заголовков по умолчанию.

**Поля**

- `readonly baseUrl: string` хранит базовый адрес, к которому добавляется путь запроса.
- `protected options: RequestInit` хранит параметры запросов с заголовком `Content-Type: application/json` по умолчанию и заголовками из конструктора.

**Методы**

- `get<T extends object>(uri: string): Promise<T>` выполняет GET-запрос по указанному пути и возвращает разобранный JSON-ответ.
- `post<T extends object>(uri: string, data: object, method: ApiPostMethods = 'POST'): Promise<T>` сериализует `data` в JSON и отправляет его по указанному пути. Тип `ApiPostMethods` допускает `POST`, `PUT` и `DELETE`.
- `protected handleResponse<T>(response: Response): Promise<T>` разбирает JSON успешного ответа. Для HTTP-ошибки с JSON-телом промис отклоняется со значением поля `error` или `response.statusText`, если поле отсутствует.

#### Класс `EventEmitter`

Брокер событий реализует паттерн «Наблюдатель» и поддерживает подписки по имени события, по регулярному выражению и на все события.

**Конструктор**

- `constructor()` создаёт пустую коллекцию подписок.

**Поля**

- `_events: Map<EventName, Set<Subscriber>>` сопоставляет имена событий или регулярные выражения наборам обработчиков. Тип `EventName` равен `string | RegExp`, а `Subscriber` — `Function`.

**Методы**

- `on<T extends object>(eventName: EventName, callback: (event: T) => void): void` регистрирует обработчик события.
- `off(eventName: EventName, callback: Subscriber): void` удаляет указанный обработчик из подписки.
- `emit<T extends object>(eventName: string, data?: T): void` передаёт данные обработчикам совпадающих подписок. Подписчики на все события получают объект с именем события и данными.
- `onAll(callback: (event: EmitterEvent) => void): void` подписывает обработчик на все события. Тип `EmitterEvent` содержит `eventName: string` и `data: unknown`.
- `offAll(): void` сбрасывает все подписки.
- `trigger<T extends object>(eventName: string, context?: Partial<T>): (event?: object) => void` возвращает функцию, которая отправляет событие с объединёнными данными вызова и контекста. При совпадении ключей используется значение из контекста.

### Данные

```typescript
type TPayment = 'card' | 'cash';

interface IProduct {
  id: string;
  description: string;
  image: string;
  title: string;
  category: string;
  price: number | null;
}

interface IBuyer {
  payment: TPayment | '';
  email: string;
  phone: string;
  address: string;
}

type BuyerErrors = Partial<Record<keyof IBuyer, string>>;
```

- `IProduct` описывает товар. Поле `id` идентифицирует товар в каталоге и корзине. Название, описание, путь к изображению и категория используются при отображении товара. Значение `null` означает, что цена товара отсутствует.
- `IBuyer` описывает данные покупателя во время оформления заказа. Тип `TPayment` допускает оплату онлайн (`card`) или при получении (`cash`). Пустая строка обозначает незаполненное поле, в том числе способ оплаты до его выбора.
- `BuyerErrors` сопоставляет полям покупателя сообщения об ошибках. Если ключ поля отсутствует, поле прошло проверку.

### Модели данных

Каждая модель хранит своё состояние и отправляет события через интерфейс `IEvents` из стартового кода. Презентер читает обновлённые данные в обработчиках этих событий.

#### Каталог товаров — `Catalog`

Хранит товары, загруженные для витрины, и товар, выбранный для подробного просмотра.

**Конструктор**

- `constructor(events: IEvents)` принимает брокер событий.

**Поля**

- `products: IProduct[]` хранит товары в порядке отображения. Изначально массив пуст.
- `selectedProduct: IProduct | null` хранит товар, выбранный для просмотра. Начальное значение — `null`.
- `events: IEvents` используется для отправки событий об изменении каталога или выбранного товара.

**Методы**

- `setProducts(products: IProduct[]): void` заменяет содержимое каталога копией переданного массива и отправляет событие `catalog:changed`.
- `getProducts(): IProduct[]` возвращает копию массива товаров в порядке отображения.
- `getProduct(id: string): IProduct | undefined` возвращает товар по идентификатору или `undefined`, если такого товара нет.
- `setSelectedProduct(product: IProduct | null): void` сохраняет товар для подробного просмотра и при изменении выбора отправляет событие `catalog:selection-changed`. Значение `null` сбрасывает выбор.
- `getSelectedProduct(): IProduct | null` возвращает выбранный товар или `null`, если товар не выбран.

#### Корзина — `Cart`

Хранит выбранные для покупки товары и рассчитывает их количество и общую стоимость.

**Конструктор**

- `constructor(events: IEvents)` принимает брокер событий.

**Поля**

- `items: IProduct[]` хранит товары в порядке их добавления в корзину. Изначально массив пуст.
- `events: IEvents` отправляет событие `cart:changed` после добавления, удаления или очистки корзины.

**Методы**

- `getItems(): IProduct[]` возвращает копию массива товаров в корзине.
- `addItem(product: IProduct): void` добавляет переданный товар в конец массива. Метод принимает в том числе повторный товар и товар без цены.
- `removeItem(product: IProduct): void` удаляет все записи с идентификатором переданного товара. Если такого идентификатора в корзине нет, состав товаров остаётся прежним.
- `clear(): void` заменяет массив товаров пустым и отправляет событие `cart:changed`, в том числе для уже пустой корзины.
- `getTotal(): number` возвращает сумму цен товаров в корзине. Товар без цены даёт нулевой вклад. Для пустой корзины метод возвращает ноль.
- `getCount(): number` возвращает количество товаров в корзине.
- `hasItem(id: string): boolean` проверяет, есть ли в корзине товар с указанным идентификатором.

#### Покупатель — `Buyer`

Хранит данные для оформления заказа, принимает частичные обновления и проверяет каждое поле отдельно.

**Конструктор**

- `constructor(events: IEvents)` принимает брокер событий.

**Поля**

- `payment: IBuyer['payment']` хранит выбранный способ оплаты.
- `address: string` хранит адрес доставки.
- `phone: string` хранит номер телефона покупателя.
- `email: string` хранит электронную почту покупателя.
- `events: IEvents` отправляет событие `buyer:changed` при изменении данных покупателя.

Начальное значение каждого из четырёх полей формы — пустая строка.

**Методы**

- `setData(data: Partial<IBuyer>): void` обновляет только переданные поля. Остальные поля сохраняют текущие значения. Пустая строка очищает соответствующее поле.
- `getData(): IBuyer` возвращает объект со значениями всех четырёх полей, включая незаполненные.
- `clear(): void` сбрасывает все четыре поля и отправляет `buyer:changed`, даже если поля уже пусты.
- `validate(): BuyerErrors` возвращает сообщения об ошибках для каждого поля, которое не прошло проверку. Способ оплаты должен быть выбран. Адрес, электронная почта и телефон должны содержать хотя бы один непробельный символ. Если все поля прошли проверку, метод возвращает пустой объект.

#### Состояние приложения — `AppState`

Хранит открытый экран модального окна и состояние отправки заказа.

- Конструктор `constructor(events: IEvents)` принимает брокер событий.
- Поля `activeModal: ModalScreen | null`, `submittingOrder: boolean` и `orderError: string` хранят открытый экран, признак отправки и сообщение об ошибке. По умолчанию окно закрыто, запрос не выполняется и сообщение пустое. Поле `events: IEvents` хранит брокер.
- `getActiveModal(): ModalScreen | null` возвращает открытый экран или `null`. `setActiveModal(screen: ModalScreen | null): void` сохраняет экран и при изменении отправляет `app:modal-changed`.
- `isSubmittingOrder(): boolean` возвращает признак отправки. `getOrderError(): string` возвращает сообщение об ошибке.
- `setOrderSubmission(submitting: boolean, error = ''): void` обновляет признак отправки и сообщение. При изменении любого из них отправляет `app:submission-changed`.

### Слой коммуникации

#### Класс `StoreApi`

Предоставляет методы загрузки каталога и отправки заказа. Класс использует композицию и выполняет запросы через объект с интерфейсом `IApi`. В `main.ts` ему передаётся экземпляр `Api` с базовым адресом `API_URL`, который состоит из `VITE_API_ORIGIN` и пути `/api/weblarek`.

**Конструктор**

- `constructor(api: IApi)` принимает клиент с методами `get` и `post`.

**Поля**

- `api: IApi` хранит клиент, через который выполняются запросы.

**Методы**

- `getProducts(): Promise<IProductListResponse>` выполняет `GET /product/`. Ответ содержит общее количество товаров `total` и массив товаров `items: IProduct[]`.
- `submitOrder(order: IOrderRequest): Promise<IOrderResponse>` отправляет `order` в теле запроса `POST /order/`. Тип `IOrderRequest` расширяет `IBuyer` и добавляет общую стоимость заказа `total` и массив идентификаторов товаров `items`. Ответ содержит идентификатор заказа `id` и подтверждённую сумму `total`.

В `main.ts` приложение загружает каталог и сохраняет массив `items` в модели `Catalog`. При ошибке загрузки сообщение выводится в консоль. Презентер вызывает `submitOrder()` после успешной проверки данных при отправке формы контактов.

### Слой представления (View)

Классы представления реализованы на основе разметки `index.html`. [Оригинальный макет «Веб-ларёк»](https://www.figma.com/design/92C0vV1ZCsVpgN9cH2DZ2d/Yandex--%D0%92%D0%B5%D0%B1-%D0%BB%D0%B0%D1%80%D1%91%D0%BA-?node-id=201-9445)

Каждый компонент управляет своим DOM-блоком. Для повторяемых блоков презентер передаёт в конструктор корневой элемент клона соответствующего `<template>`. Представления получают готовые данные через `render(data?: Partial<T>): HTMLElement` базового `Component<T>`. Одноимённые сеттеры записывают значения в DOM. Поля `container` и метод `render` наследуются от `Component<T>`.

Компоненты сообщают о действиях пользователя через `IEvents` или вызывают переданный в конструктор обработчик, который отправляет событие. В обработчиках этих событий презентер читает и обновляет модели, вызывать API и передавать представлениям данные для отображения. Типы представления находятся в `src/types/index.ts` и строятся на существующих типах товаров и покупателя.

```typescript
type ProductId = IProduct['id'];
type CardData = Pick<IProduct, 'title' | 'price'>;
type CatalogCardData = CardData & Pick<IProduct, 'category'> & { imageUrl: string };
type PreviewCardData = CatalogCardData & Pick<IProduct, 'description'> & {
  actionLabel: string;
  actionDisabled: boolean;
};
type BasketCardData = CardData & { index: number };

type FormState = { valid: boolean; errors: string[] };
type OrderFormData = FormState & Pick<IBuyer, 'payment' | 'address'>;
type ContactsFormData = FormState & Pick<IBuyer, 'email' | 'phone'>;
```

Адрес изображения `imageUrl` формируется в презентере из `CDN_URL` и пути товара. Презентер получает ошибки через `Buyer.validate()` и передаёт каждой форме ошибки её полей. Для первого шага учитываются `payment` и `address`, для второго — `email` и `phone`. Форма получает `valid: true`, когда у её полей нет ошибок.

#### Шапка — `Header`

Управляет кнопкой корзины в `.header` и счётчиком товаров.

- Конструктор `constructor(container: HTMLElement, events: IEvents)` принимает шапку и брокер событий.
- Поля `basketButton: HTMLButtonElement` и `counterElement: HTMLElement` хранят кнопку `.header__basket` и счётчик `.header__basket-counter`. Поле `events: IEvents` используется для отправки события.
- Сеттер `counter: number` обновляет счётчик. Тип данных для `render` — `{ counter: number }`.
- Клик по кнопке отправляет `header:basket-open` без данных. Презентер открывает корзину.

#### Витрина — `Gallery`

Выводит карточки каталога в `main.gallery`.

- Конструктор `constructor(container: HTMLElement)` принимает корневой элемент витрины. Дополнительных полей нет.
- Сеттер `items: HTMLElement[]` заменяет дочерние узлы витрины готовыми карточками в переданном порядке. Тип данных для `render` — `{ items: HTMLElement[] }`.
- События выбора товара отправляют сами карточки.

#### Базовая карточка — `Card<T extends CardData>`

Абстрактный класс на основе `Component<T>`. Выносит общую работу с названием и ценой из трёх шаблонов карточек.

- Конструктор `protected constructor(container: HTMLElement)` принимает корневой элемент карточки.
- Поля `titleElement: HTMLElement` и `priceElement: HTMLElement` хранят узлы `.card__title` и `.card__price`.
- Сеттеры `title: string` и `price: IProduct['price']` выводят название и форматируют цену в синапсах. Для `null` поле цены показывает «Бесценно».

#### Карточка с изображением — `ProductCard<T extends CatalogCardData>`

Абстрактный класс на основе `Card<T>`. Объединяет отображение категории и изображения для витрины и подробного просмотра.

- Конструктор `protected constructor(container: HTMLElement)` принимает корневой элемент карточки.
- Поля `categoryElement: HTMLElement` и `imageElement: HTMLImageElement` хранят узлы `.card__category` и `.card__image`.
- Сеттер `category: IProduct['category']` обновляет текст, снимает прежние модификаторы категорий и применяет модификатор из `categoryMap`, если категория известна.
- Сеттер `imageUrl: string` задаёт адрес изображения. Декоративное изображение сохраняет пустой `alt` из шаблона.

#### Карточка витрины — `CatalogCard`

Наследует `ProductCard<CatalogCardData>` и отвечает за `#card-catalog`.

- Конструктор `constructor(container: HTMLButtonElement, onSelect: () => void)` принимает кнопку из шаблона и один раз привязывает к клику переданный обработчик.
- Клик вызывает `onSelect`. Переданный обработчик отправляет `catalog-card:select` с данными `{ id: ProductId }`, используя ID, захваченный при создании карточки. Презентер открывает подробный просмотр выбранного товара.

#### Карточка подробного просмотра — `PreviewCard`

Наследует `ProductCard<PreviewCardData>` и отвечает за `#card-preview`.

- Конструктор `constructor(container: HTMLElement, events: IEvents)` принимает корневой элемент из шаблона и брокер.
- Поля `descriptionElement: HTMLElement` и `actionButton: HTMLButtonElement` хранят узел `.card__text` и кнопку `.card__button`.
- Сеттер `description: string` выводит описание. Сеттеры `actionLabel: string` и `actionDisabled: boolean` применяют переданные презентером подпись и состояние кнопки.
- Конструктор привязывает к кнопке обработчик. Клик по активной кнопке отправляет `preview-card:action` без данных. Презентер получает выбранный товар из `Catalog`. Презентер выбирает состояние кнопки по цене и наличию товара в корзине. Он отключает кнопку «Недоступно» при цене `null`, передаёт «Удалить из корзины» для добавленного товара и «Купить» для остальных товаров с ценой. При обработке события презентер проверяет цену и наличие товара в корзине. После добавления или удаления он закрывает окно.

#### Строка корзины — `BasketCard`

Наследует `Card<BasketCardData>` и отвечает за `#card-basket`.

- Конструктор `constructor(container: HTMLLIElement, onRemove: () => void)` принимает строку из шаблона и один раз привязывает переданный обработчик к кнопке удаления.
- Поля `indexElement: HTMLElement` и `removeButton: HTMLButtonElement` хранят `.basket__item-index` и `.basket__item-delete`.
- Сеттер `index: number` выводит порядковый номер строки начиная с единицы. Название и цена выводятся средствами базовой карточки.
- Клик по кнопке удаления вызывает `onRemove`. Переданный обработчик отправляет `basket-card:remove` с данными `{ id: ProductId }`, используя ID, захваченный при создании строки.

#### Корзина — `BasketView`

Выводит строки и итоговую стоимость в `#basket`.

- Конструктор `constructor(container: HTMLElement, events: IEvents)` принимает корневой элемент корзины и брокер.
- Поля `list: HTMLUListElement`, `totalElement: HTMLElement`, `checkoutButton: HTMLButtonElement` и `events: IEvents` хранят `.basket__list`, `.basket__price`, `.basket__button` и брокер.
- Сеттер `items: HTMLElement[]` заменяет строки списка. Сообщение «Корзина пуста» для пустого списка выводят стили стартовой вёрстки. Сеттер `total: number` выводит сумму в синапсах. Сеттер `checkoutEnabled: boolean` отдельно управляет доступностью кнопки «Оформить». Тип данных для `render` — `BasketViewData`.
- Клик по активной кнопке отправляет `basket:checkout` без данных.

#### Модальное окно — `Modal`

Управляет оболочкой `#modal-container`. От `Modal` другие классы наследоваться не будут. Карточка подробного просмотра, корзина, формы и подтверждение заказа передаются как готовые DOM-узлы. Каждый из этих компонентов можно вывести в другом контейнере.

- Конструктор `constructor(container: HTMLElement, events: IEvents)` принимает оболочку и брокер.
- Поля `contentElement: HTMLElement`, `closeButton: HTMLButtonElement` и `events: IEvents` хранят `.modal__content`, `.modal__close` и брокер.
- Сеттер `content: HTMLElement` заменяет узел внутри `.modal__content`. Тип данных для `render` — `{ content: HTMLElement }`.
- Методы `open(): void` и `close(): void` добавляют и снимают класс `modal_active`. При закрытии содержимое очищается. Приватный метод `requestClose(source: ModalCloseSource): void` отправляет запрос на закрытие из обработчиков конструктора. Стили страницы блокируют прокрутку фона при открытом окне. Оболочка модального окна не получает собственной области прокрутки.
- Клик по крестику или непосредственно по подложке отправляет `modal:close-request` с данными `{ source: 'button' | 'overlay' }`. Презентер вызывает `close()`. Клики внутри `.modal__container` не отправляют событие закрытия.

#### Базовая форма — `Form<T extends FormState>`

Абстрактный класс на основе `Component<T>`. Объединяет обработку ввода и отправки формы, отображение ошибок и управление кнопкой отправки.

- Конструктор `protected constructor(container: HTMLFormElement, events: IEvents)` принимает форму и брокер.
- Поля `submitButton: HTMLButtonElement`, `errorsElement: HTMLElement` и `events: IEvents` хранят кнопку `[type="submit"]`, узел `.form__errors` и брокер.
- Сеттер `valid: boolean` управляет доступностью кнопки. Сеттер `errors: string[]` выводит переданные сообщения в `.form__errors`.
- Методы `protected abstract handleInput(input: HTMLInputElement): void` и `protected abstract handleSubmit(): void` реализуются в наследниках. Базовый класс передаёт изменённое поле первому методу. При отправке он отменяет стандартное действие браузера и вызывает второй метод, если кнопка активна.

#### Форма оплаты и доставки — `OrderForm`

Наследует `Form<OrderFormData>` и отвечает за `#order`.

- Конструктор `constructor(container: HTMLFormElement, events: IEvents)` принимает форму из шаблона и брокер.
- Поля `addressInput: HTMLInputElement` и `paymentButtons: Record<TPayment, HTMLButtonElement>` хранят поле `address` и кнопки `card` и `cash`.
- Сеттеры `address: IBuyer['address']` и `payment: IBuyer['payment']` заполняют поле адреса и отмечают выбранную кнопку модификатором `button_alt-active` и атрибутом `aria-pressed`. Пустая строка снимает выделение.
- `handleInput(input: HTMLInputElement): void` отправляет `order:address-change` с данными `{ address: IBuyer['address'] }`. Клик по способу оплаты отправляет `order:payment-select` с данными `{ payment: TPayment }`.
- `handleSubmit(): void` отправляет `order:submit` без данных. Доступность отправки определяют ошибки оплаты и адреса. Получив событие, презентер показывает второй шаг.

#### Форма контактов — `ContactsForm`

Наследует `Form<ContactsFormData>` и отвечает за `#contacts`.

- Конструктор `constructor(container: HTMLFormElement, events: IEvents)` принимает форму из шаблона и брокер.
- Поля `emailInput: HTMLInputElement` и `phoneInput: HTMLInputElement` хранят поля `email` и `phone`.
- Сеттеры `email: IBuyer['email']` и `phone: IBuyer['phone']` заполняют соответствующие поля значениями из модели.
- `handleInput(input: HTMLInputElement): void` отправляет `contacts:change` с данными `{ field: keyof Pick<IBuyer, 'email' | 'phone'>; value: string }`.
- `handleSubmit(): void` отправляет `contacts:submit` без данных. Состояние кнопки определяется при обновлении данных покупателя. Получив событие отправки формы, презентер формирует заказ. После успешного ответа он очищает корзину и данные покупателя, обновляет счётчик и показывает `OrderSuccess` с суммой из ответа.

#### Подтверждение заказа — `OrderSuccess`

Отображает подтверждение в `#success` и сумму, полученную от сервера.

- Конструктор `constructor(container: HTMLElement, events: IEvents)` принимает корневой элемент из шаблона и брокер.
- Поля `descriptionElement: HTMLElement`, `closeButton: HTMLButtonElement` и `events: IEvents` хранят `.order-success__description`, `.order-success__close` и брокер.
- Сеттер `total: IOrderResponse['total']` выводит сумму в строке «Списано … синапсов». Тип данных для `render` — `Pick<IOrderResponse, 'total'>`.
- Клик по кнопке «За новыми покупками!» отправляет `order-success:continue` без данных. Презентер закрывает окно подтверждения.

### События приложения

Брокер `EventEmitter` передаёт события от представлений и моделей. В таблице указаны имя события, передаваемые данные и условие отправки.

| Событие | Данные | Когда отправляется |
| --- | --- | --- |
| `header:basket-open` | — | Нажатие кнопки корзины в шапке. |
| `catalog-card:select` | `{ id: ProductId }` | Нажатие карточки товара на витрине. |
| `preview-card:action` | — | Нажатие активной кнопки действия в карточке подробного просмотра. |
| `basket-card:remove` | `{ id: ProductId }` | Нажатие кнопки удаления в строке корзины. |
| `basket:checkout` | — | Нажатие активной кнопки «Оформить». |
| `modal:close-request` | `{ source: 'button' \| 'overlay' }` | Нажатие крестика или клик по подложке. |
| `order:payment-select` | `{ payment: TPayment }` | Нажатие кнопки выбора оплаты. |
| `order:address-change` | `{ address: IBuyer['address'] }` | Ввод в поле адреса. |
| `order:submit` | — | Отправка формы оплаты и доставки при активной кнопке. |
| `contacts:change` | `{ field: keyof Pick<IBuyer, 'email' \| 'phone'>; value: string }` | Ввод в поле почты или телефона. |
| `contacts:submit` | — | Отправка формы контактов при активной кнопке. |
| `order-success:continue` | — | Нажатие кнопки «За новыми покупками!». |
| `catalog:changed` | — | Замена массива товаров в модели каталога. |
| `catalog:selection-changed` | — | Изменение или сброс выбранного товара в модели каталога. |
| `cart:changed` | — | Вызов добавления, удаления или очистки корзины. |
| `buyer:changed` | — | Изменение поля или сброс данных покупателя. |
| `app:modal-changed` | — | Изменение открытого экрана модального окна. |
| `app:submission-changed` | — | Изменение состояния отправки заказа или сообщения об ошибке. |

### Презентер

У приложения одна страница. Её презентер расположен в `src/main.ts` и состоит из обработчиков, подписанных на общий `EventEmitter`. Здесь создаются модели, представления и `StoreApi`, а данные моделей преобразуются в параметры для `render`. События отправляют модели и представления.

- При запуске `StoreApi.getProducts()` загружает товары. `Catalog.setProducts()` сохраняет массив, а обработчик `catalog:changed` создаёт карточки и передаёт их витрине.
- Выбор карточки сохраняется в каталоге. Обработчик `catalog:selection-changed` открывает подробный просмотр. Презентер проверяет цену и наличие в корзине перед добавлением или удалением товара.
- При запуске `Cart.clear()` и `Buyer.clear()` отправляют события для начального отображения. Обработчик `cart:changed` обновляет счётчик, строки, сумму и `checkoutEnabled` независимо от открытого окна.
- Оформление заказа начинается с оплаты и доставки, затем показывается форма контактов. Обработчики ввода сохраняют поля в `Buyer`. Событие `buyer:changed` обновляет поля, ошибки и кнопки обеих форм. Корзина и формы передают готовую разметку в модальное окно через `render()` без данных.
- Презентер учитывает ошибки полей при обновлении форм. При отправке формы контактов он проверяет наличие товаров и передаёт покупателя, идентификаторы товаров и сумму в `StoreApi.submitOrder()`. Пока запрос выполняется, кнопка «Оплатить» отключена. При успехе презентер показывает сумму из ответа и очищает корзину и поля покупателя. При ошибке сообщение сохраняется в `AppState`, а данные заказа доступны для повторной попытки.
- Крестик, подложка и кнопка подтверждения отправляют события, по которым презентер сбрасывает открытый экран в `AppState`. Обработчик `app:modal-changed` показывает готовый компонент или закрывает модальное окно.
