import readline from "readline";
import { InventoryService } from "../../bll/services/InventoryService";
import { ValidationError } from "../../common/errors/ValidationError";
import { NotFoundError } from "../../common/errors/NotFoundError";
import { DataAccessError } from "../../common/errors/DataAccessError";

function ask(rl: readline.Interface, question: string): Promise<string> {
    return new Promise(resolve => rl.question(question, answer => resolve(answer)));
}
export class ConsoleMenu {
    constructor(private inventoryService: InventoryService) {}
    start(): void {
        const rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout,
        });

        const loop = async () => {
            console.log("\n===== СКЛАД: ГОЛОВНЕ МЕНЮ =====");
            console.log("1. Категорії");
            console.log("2. Товари");
            console.log("3. Локації");
            console.log("4. Залишки (прихід/витрата)");
            console.log("5. Постачальники");
            console.log("0. Вихід");

            const choice = (await ask(rl, "Ваш вибір: ")).trim();
            try {
                switch (choice) {
                    case "1":
                        await this.categoriesMenu(rl);
                        break;
                    case "2":
                        await this.productsMenu(rl);
                        break;
                    case "3":
                        await this.locationsMenu(rl);
                        break;
                    case "4":
                        await this.stockMenu(rl);
                        break;
                    case "5":
                        await this.suppliersMenu(rl);
                        break;
                    case "0":
                        rl.close();
                        return;
                    default:
                        console.log("Невірний вибір");
                }
            } catch (err: any) {
                if (
                    err instanceof ValidationError ||
                    err instanceof NotFoundError ||
                    err instanceof DataAccessError
                ) {
                    console.log("Помилка: " + err.message);
                } else {
                    console.log("Неочікувана помилка: " + err.message);
                }
            }

            loop();
        };

        loop();
    }
    private async categoriesMenu(rl: readline.Interface) {
        console.log("\n--- Категорії ---");
        console.log("1. Показати всі");
        console.log("2. Додати категорію");
        console.log("3. Оновити категорію");
        console.log("4. Видалити категорію");
        console.log("5. Переглянути категорію по ID");
        console.log("0. Назад");

        const choice = (await ask(rl, "Ваш вибір: ")).trim();

        switch (choice) {
            case "1": {
                const cats = await this.inventoryService.getAllCategories();
                if (!cats.length) {
                    console.log("Категорій немає.");
                } else {
                    console.log("Категорії:");
                    for (const c of cats) {
                        console.log(`- [${c.id}] ${c.name} (${c.description})`);
                    }
                }
                break;
            }
            case "2": {
                const name = (await ask(rl, "Назва категорії: ")).trim();
                const descr = (await ask(rl, "Опис (можна пропустити): ")).trim();
                await this.inventoryService.addCategory(name, descr);
                console.log("Категорію додано.");
                break;
            }
            case "3": {
                const id = (await ask(rl, "ID категорії: ")).trim();
                const name = (await ask(rl, "Нова назва: ")).trim();
                const descr = (await ask(rl, "Новий опис: ")).trim();
                await this.inventoryService.updateCategory(id, name, descr);
                console.log("Категорію оновлено.");
                break;
            }
            case "4": {
                const id = (await ask(rl, "ID категорії для видалення: ")).trim();
                await this.inventoryService.removeCategory(id);
                console.log("Категорію видалено.");
                break;
            }
            case "5": {
                const id = (await ask(rl, "ID категорії: ")).trim();
                const cat = await this.inventoryService.getCategoryById(id);
                console.log(`[${cat.id}] ${cat.name} (${cat.description})`);
                break;
            }
        }
    }
    private async productsMenu(rl: readline.Interface) {
        console.log("\n--- Товари ---");
        console.log("1. Показати всі");
        console.log("2. Додати товар");
        console.log("3. Оновити товар");
        console.log("4. Видалити товар");
        console.log("5. Пошук товарів");
        console.log("6. Переглянути товар по ID");
        console.log("7. Показати відсортовані по назві");
        console.log("8. Показати відсортовані по бренду");
        console.log("9. Показати відсортовані по ціні");
        console.log("0. Назад");
        const choice = (await ask(rl, "Ваш вибір: ")).trim();
        switch (choice) {
            case "1": {
                const products = await this.inventoryService.getAllProducts();
                await this.printProductsWithStock(products);
                break;
            }
            case "2": {
                const name = (await ask(rl, "Назва товару: ")).trim();
                const sku = (await ask(rl, "SKU: ")).trim();
                const brand = (await ask(rl, "Бренд: ")).trim();

                const cats = await this.inventoryService.getAllCategories();
                if (!cats.length) {
                    console.log("Спочатку додайте хоча б одну категорію.");
                    break;
                }
                console.log("Доступні категорії:");
                for (const c of cats) {
                    console.log(`- [${c.id}] ${c.name}`);
                }
                const catId = (await ask(rl, "ID категорії: ")).trim();

                const priceStr = (await ask(rl, "Ціна (грн): ")).trim();
                const price = Number(priceStr);
                if (Number.isNaN(price)) {
                    console.log("Ціна повинна бути числом.");
                    break;
                }

                await this.inventoryService.addProduct(name, sku, brand, catId, price);
                console.log("Товар додано.");
                break;
            }
            case "3": {
                const id = (await ask(rl, "ID товару: ")).trim();
                const name = (await ask(rl, "Нова назва: ")).trim();
                const brand = (await ask(rl, "Новий бренд: ")).trim();
                const priceStr = (await ask(rl, "Нова ціна (грн): ")).trim();
                const price = Number(priceStr);
                if (Number.isNaN(price)) {
                    console.log("Ціна повинна бути числом.");
                    break;
                }
                await this.inventoryService.updateProduct(id, name, brand, price);
                console.log("Товар оновлено.");
                break;
            }
            case "4": {
                const id = (await ask(rl, "ID товару для видалення: ")).trim();
                await this.inventoryService.removeProduct(id);
                console.log("Товар видалено.");
                break;
            }
            case "5": {
                const keyword = (await ask(rl, "Ключове слово (назва/SKU/бренд): ")).trim();
                const found = await this.inventoryService.searchProducts(keyword);
                if (!found.length) {
                    console.log("Нічого не знайдено.");
                } else {
                    await this.printProductsWithStock(found);
                }
                break;
            }
            case "6": {
                const id = (await ask(rl, "ID товару: ")).trim();
                const p = await this.inventoryService.getProductById(id);
                const total = await this.inventoryService.getTotalQuantity(p.id);
                console.log(
                    `[${p.id}] ${p.name} (SKU: ${p.sku}, бренд: ${p.brand}, ціна: ${p.unitPrice} грн, залишок: ${total})`
                );
                break;
            }
            case "7": {
                const sorted = await this.inventoryService.getProductsSortedByName();
                await this.printProductsWithStock(sorted);
                break;
            }
            case "8": {
                const sorted = await this.inventoryService.getProductsSortedByBrand();
                await this.printProductsWithStock(sorted);
                break;
            }
            case "9": {
                const sorted = await this.inventoryService.getProductsSortedByPrice();
                await this.printProductsWithStock(sorted);
                break;
            }
        }
    }
    private async printProductsWithStock(
        products: Awaited<ReturnType<InventoryService["getAllProducts"]>>
    ) {
        if (!products.length) {
            console.log("Товарів немає.");
            return;
        }
        console.log("Товари:");
        for (const p of products) {
            const total = await this.inventoryService.getTotalQuantity(p.id);
            console.log(
                `- [${p.id}] ${p.name} (SKU: ${p.sku}, бренд: ${p.brand}, ціна: ${p.unitPrice} грн, залишок: ${total})`
            );
        }
    }
    private async locationsMenu(rl: readline.Interface) {
        console.log("\n--- Локації складу ---");
        console.log("1. Показати всі");
        console.log("2. Додати локацію");
        console.log("0. Назад");

        const choice = (await ask(rl, "Ваш вибір: ")).trim();

        if (choice === "1") {
            const locs = await this.inventoryService.getAllLocations();
            if (!locs.length) {
                console.log("Локацій немає.");
            } else {
                console.log("Локації:");
                for (const l of locs) {
                    console.log(`- [${l.id}] ${l.code} (${l.description})`);
                }
            }
        } else if (choice === "2") {
            const code = (await ask(rl, "Код локації (наприклад A-01): ")).trim();
            const descr = (await ask(rl, "Опис: ")).trim();
            await this.inventoryService.addLocation(code, descr);
            console.log("Локацію додано.");
        }
    }
    private async stockMenu(rl: readline.Interface) {
        console.log("\n--- Залишки ---");
        console.log("1. Прихід (збільшити залишок)");
        console.log("2. Витрата (зменшити залишок)");
        console.log("3. Показати залишки по товару");
        console.log("0. Назад");

        const choice = (await ask(rl, "Ваш вибір: ")).trim();

        switch (choice) {
            case "1": {
                const productId = (await ask(rl, "ID товару: ")).trim();
                const locationId = (await ask(rl, "ID локації: ")).trim();
                const amountStr = (await ask(rl, "Кількість: ")).trim();
                const amount = Number(amountStr);
                if (Number.isNaN(amount) || amount <= 0) {
                    console.log("Кількість повинна бути додатнім числом.");
                    break;
                }
                await this.inventoryService.increaseStock(productId, locationId, amount);
                console.log("Залишок збільшено.");
                break;
            }
            case "2": {
                const productId = (await ask(rl, "ID товару: ")).trim();
                const locationId = (await ask(rl, "ID локації: ")).trim();
                const amountStr = (await ask(rl, "Кількість: ")).trim();
                const amount = Number(amountStr);
                if (Number.isNaN(amount) || amount <= 0) {
                    console.log("Кількість повинна бути додатнім числом.");
                    break;
                }
                await this.inventoryService.decreaseStock(productId, locationId, amount);
                console.log("Залишок зменшено.");
                break;
            }
            case "3": {
                const productId = (await ask(rl, "ID товару: ")).trim();
                const records = await this.inventoryService.getStockByProduct(productId);
                if (!records.length) {
                    console.log("Немає записів про залишки для цього товару.");
                } else {
                    console.log("Залишки по локаціях:");
                    for (const r of records) {
                        console.log(`- Локація: ${r.locationId}, кількість: ${r.quantity}`);
                    }
                }
                break;
            }
        }
    }
    private async suppliersMenu(rl: readline.Interface) {
        console.log("\n--- Постачальники ---");
        console.log("1. Показати всіх");
        console.log("2. Додати постачальника");
        console.log("3. Оновити постачальника");
        console.log("4. Видалити постачальника");
        console.log("5. Переглянути по ID");
        console.log("6. Пошук");
        console.log("7. Сортувати по імені");
        console.log("8. Сортувати по прізвищу");
        console.log("0. Назад");

        const choice = (await ask(rl, "Ваш вибір: ")).trim();

        switch (choice) {
            case "1": {
                const list = await this.inventoryService.getAllSuppliers();
                if (!list.length) {
                    console.log("Немає постачальників.");
                } else {
                    list.forEach(s =>
                        console.log(
                            `[${s.id}] ${s.firstName} ${s.lastName} (${s.company}, tel: ${s.phone})`
                        )
                    );
                }
                break;
            }
            case "2": {
                const fn = (await ask(rl, "Імʼя: ")).trim();
                const ln = (await ask(rl, "Прізвище: ")).trim();
                const ph = (await ask(rl, "Телефон: ")).trim();
                const comp = (await ask(rl, "Компанія: ")).trim();
                await this.inventoryService.addSupplier(fn, ln, ph, comp);
                console.log("Постачальника додано.");
                break;
            }
            case "3": {
                const id = (await ask(rl, "ID постачальника: ")).trim();
                const fn = (await ask(rl, "Нове імʼя: ")).trim();
                const ln = (await ask(rl, "Нове прізвище: ")).trim();
                const ph = (await ask(rl, "Новий телефон: ")).trim();
                const comp = (await ask(rl, "Нова компанія: ")).trim();
                await this.inventoryService.updateSupplier(id, fn, ln, ph, comp);
                console.log("Постачальника оновлено.");
                break;
            }
            case "4": {
                const id = (await ask(rl, "ID постачальника для видалення: ")).trim();
                await this.inventoryService.removeSupplier(id);
                console.log("Постачальника видалено.");
                break;
            }
            case "5": {
                const id = (await ask(rl, "ID постачальника: ")).trim();
                const s = await this.inventoryService.getSupplierById(id);
                console.log(
                    `[${s.id}] ${s.firstName} ${s.lastName} (${s.company}, tel: ${s.phone})`
                );
                break;
            }
            case "6": {
                const key = (await ask(rl, "Ключове слово (імʼя/прізвище/компанія): ")).trim();
                const list = await this.inventoryService.searchSuppliers(key);
                if (!list.length) {
                    console.log("Нічого не знайдено.");
                } else {
                    list.forEach(s =>
                        console.log(
                            `[${s.id}] ${s.firstName} ${s.lastName} (${s.company}, tel: ${s.phone})`
                        )
                    );
                }
                break;
            }
            case "7": {
                const list = await this.inventoryService.getSuppliersSortedByFirstName();
                list.forEach(s =>
                    console.log(`${s.firstName} ${s.lastName} (${s.company}, tel: ${s.phone})`)
                );
                break;
            }
            case "8": {
                const list = await this.inventoryService.getSuppliersSortedByLastName();
                list.forEach(s =>
                    console.log(`${s.lastName} ${s.firstName} (${s.company}, tel: ${s.phone})`)
                );
                break;
            }
        }
    }
}
