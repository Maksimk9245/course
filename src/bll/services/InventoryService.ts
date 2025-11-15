import { IRepository } from "../../dal/interfaces/IRepository";
import { Category } from "../entities/Category";
import { Product } from "../entities/Product";
import { WarehouseLocation } from "../entities/WarehouseLocation";
import { StockRecord } from "../entities/StockRecord";
import { Supplier } from "../entities/Supplier";
import { ValidationError } from "../../common/errors/ValidationError";
import { NotFoundError } from "../../common/errors/NotFoundError";
import { generateId } from "../../common/utils/idGenerator";

export class InventoryService {
    constructor(
        private categoryRepo: IRepository<Category>,
        private productRepo: IRepository<Product>,
        private locationRepo: IRepository<WarehouseLocation>,
        private stockRepo: IRepository<StockRecord>,
        private supplierRepo: IRepository<Supplier>
    ) {}
    async addCategory(name: string, description: string): Promise<Category> {
        if (!name.trim()) throw new ValidationError("Назва категорії не може бути порожньою");

        const cat = new Category(generateId(), name.trim(), description.trim(), new Date(), new Date());
        await this.categoryRepo.add(cat);
        return cat;
    }

    async getAllCategories(): Promise<Category[]> {
        return this.categoryRepo.getAll();
    }

    async getCategoryById(id: string): Promise<Category> {
        const c = await this.categoryRepo.getById(id);
        if (!c) throw new NotFoundError("Категорію не знайдено");
        return c;
    }

    async updateCategory(id: string, name: string, description: string): Promise<void> {
        const c = await this.categoryRepo.getById(id);
        if (!c) throw new NotFoundError("Категорію не знайдено");

        if (!name.trim()) throw new ValidationError("Назва категорії не може бути порожньою");

        c.name = name.trim();
        c.description = description.trim();
        c.updatedAt = new Date();

        await this.categoryRepo.update(c);
    }

    async removeCategory(id: string): Promise<void> {
        await this.categoryRepo.delete(id);
    }
    async addProduct(
        name: string,
        sku: string,
        brand: string,
        categoryId: string,
        unitPrice: number
    ): Promise<Product> {
        if (!name.trim()) throw new ValidationError("Назва товару не може бути порожньою");
        if (!sku.trim()) throw new ValidationError("SKU не може бути порожнім");
        if (!brand.trim()) throw new ValidationError("Бренд не може бути порожнім");
        if (unitPrice < 0) throw new ValidationError("Ціна не може бути від'ємною");

        const category = await this.categoryRepo.getById(categoryId);
        if (!category) throw new NotFoundError("Категорію не знайдено");

        const all = await this.productRepo.getAll();
        if (all.some(p => p.sku.toLowerCase() === sku.toLowerCase())) {
            throw new ValidationError("Товар з таким SKU вже існує");
        }

        const p = new Product(
            generateId(),
            name.trim(),
            sku.trim(),
            brand.trim(),
            categoryId,
            unitPrice,
            new Date(),
            new Date()
        );
        await this.productRepo.add(p);
        return p;
    }

    async getAllProducts(): Promise<Product[]> {
        return this.productRepo.getAll();
    }

    async getProductById(id: string): Promise<Product> {
        const p = await this.productRepo.getById(id);
        if (!p) throw new NotFoundError("Товар не знайдено");
        return p;
    }

    async updateProduct(
        id: string,
        name: string,
        brand: string,
        unitPrice: number
    ): Promise<void> {
        const p = await this.productRepo.getById(id);
        if (!p) throw new NotFoundError("Товар не знайдено");

        if (!name.trim()) throw new ValidationError("Назва товару не може бути порожньою");
        if (!brand.trim()) throw new ValidationError("Бренд не може бути порожнім");
        if (unitPrice < 0) throw new ValidationError("Ціна не може бути від'ємною");

        p.name = name.trim();
        p.brand = brand.trim();
        p.unitPrice = unitPrice;
        p.updatedAt = new Date();

        await this.productRepo.update(p);
    }

    async removeProduct(id: string): Promise<void> {
        const stock = await this.stockRepo.getAll();
        const hasStock = stock.some(s => s.productId === id && s.quantity > 0);
        if (hasStock) {
            throw new ValidationError("Не можна видалити товар з ненульовим залишком");
        }
        await this.productRepo.delete(id);
    }

    async searchProducts(keyword: string): Promise<Product[]> {
        const all = await this.productRepo.getAll();
        const k = keyword.toLowerCase();
        return all.filter(p =>
            p.name.toLowerCase().includes(k) ||
            p.sku.toLowerCase().includes(k) ||
            p.brand.toLowerCase().includes(k)
        );
    }

    async getProductsSortedByName(): Promise<Product[]> {
        const all = await this.productRepo.getAll();
        return all.slice().sort((a, b) => a.name.localeCompare(b.name));
    }

    async getProductsSortedByBrand(): Promise<Product[]> {
        const all = await this.productRepo.getAll();
        return all.slice().sort((a, b) => a.brand.localeCompare(b.brand));
    }

    async getProductsSortedByPrice(): Promise<Product[]> {
        const all = await this.productRepo.getAll();
        return all.slice().sort((a, b) => a.unitPrice - b.unitPrice);
    }
    async addLocation(code: string, description: string): Promise<WarehouseLocation> {
        if (!code.trim()) throw new ValidationError("Код локації не може бути порожнім");

        const all = await this.locationRepo.getAll();
        if (all.some(l => l.code.toLowerCase() === code.toLowerCase())) {
            throw new ValidationError("Локація з таким кодом вже існує");
        }

        const loc = new WarehouseLocation(
            generateId(),
            code.trim(),
            description.trim(),
            new Date(),
            new Date()
        );
        await this.locationRepo.add(loc);
        return loc;
    }

    async getAllLocations(): Promise<WarehouseLocation[]> {
        return this.locationRepo.getAll();
    }
    async increaseStock(productId: string, locationId: string, amount: number): Promise<void> {
        if (amount <= 0) throw new ValidationError("Кількість повинна бути > 0");

        const product = await this.productRepo.getById(productId);
        if (!product) throw new NotFoundError("Товар не знайдено");

        const location = await this.locationRepo.getById(locationId);
        if (!location) throw new NotFoundError("Локацію не знайдено");

        const all = await this.stockRepo.getAll();
        let rec = all.find(r => r.productId === productId && r.locationId === locationId);

        const now = new Date();
        if (!rec) {
            rec = new StockRecord(generateId(), productId, locationId, 0, now, now);
            await this.stockRepo.add(rec);
        }

        rec.quantity += amount;
        rec.updatedAt = now;
        await this.stockRepo.update(rec);
    }

    async decreaseStock(productId: string, locationId: string, amount: number): Promise<void> {
        if (amount <= 0) throw new ValidationError("Кількість повинна бути > 0");

        const all = await this.stockRepo.getAll();
        const rec = all.find(r => r.productId === productId && r.locationId === locationId);
        if (!rec) throw new NotFoundError("Запис про залишки не знайдено");

        if (rec.quantity < amount) throw new ValidationError("Недостатньо товару на складі");

        rec.quantity -= amount;
        rec.updatedAt = new Date();
        await this.stockRepo.update(rec);
    }

    async getStockByProduct(productId: string): Promise<StockRecord[]> {
        const all = await this.stockRepo.getAll();
        return all.filter(r => r.productId === productId);
    }

    async getTotalQuantity(productId: string): Promise<number> {
        const all = await this.stockRepo.getAll();
        return all
            .filter(r => r.productId === productId)
            .reduce((sum, r) => sum + r.quantity, 0);
    }
    async addSupplier(firstName: string, lastName: string, phone: string, company: string): Promise<Supplier> {
        if (!firstName.trim()) throw new ValidationError("Імʼя не може бути порожнім");
        if (!lastName.trim()) throw new ValidationError("Прізвище не може бути порожнім");
        if (!phone.trim()) throw new ValidationError("Телефон не може бути порожнім");

        const s = new Supplier(
            generateId(),
            firstName.trim(),
            lastName.trim(),
            phone.trim(),
            company.trim(),
            new Date(),
            new Date()
        );
        await this.supplierRepo.add(s);
        return s;
    }

    async getAllSuppliers(): Promise<Supplier[]> {
        return this.supplierRepo.getAll();
    }

    async getSupplierById(id: string): Promise<Supplier> {
        const s = await this.supplierRepo.getById(id);
        if (!s) throw new NotFoundError("Постачальника не знайдено");
        return s;
    }

    async updateSupplier(
        id: string,
        firstName: string,
        lastName: string,
        phone: string,
        company: string
    ): Promise<void> {
        const s = await this.supplierRepo.getById(id);
        if (!s) throw new NotFoundError("Постачальника не знайдено");

        if (!firstName.trim()) throw new ValidationError("Імʼя не може бути порожнім");
        if (!lastName.trim()) throw new ValidationError("Прізвище не може бути порожнім");
        if (!phone.trim()) throw new ValidationError("Телефон не може бути порожнім");

        s.firstName = firstName.trim();
        s.lastName = lastName.trim();
        s.phone = phone.trim();
        s.company = company.trim();
        s.updatedAt = new Date();

        await this.supplierRepo.update(s);
    }

    async removeSupplier(id: string): Promise<void> {
        const s = await this.supplierRepo.getById(id);
        if (!s) throw new NotFoundError("Постачальника не знайдено");
        await this.supplierRepo.delete(id);
    }

    async searchSuppliers(keyword: string): Promise<Supplier[]> {
        const all = await this.supplierRepo.getAll();
        const k = keyword.toLowerCase();
        return all.filter(s =>
            s.firstName.toLowerCase().includes(k) ||
            s.lastName.toLowerCase().includes(k) ||
            s.company.toLowerCase().includes(k)
        );
    }

    async getSuppliersSortedByFirstName(): Promise<Supplier[]> {
        const all = await this.supplierRepo.getAll();
        return all.slice().sort((a, b) => a.firstName.localeCompare(b.firstName));
    }

    async getSuppliersSortedByLastName(): Promise<Supplier[]> {
        const all = await this.supplierRepo.getAll();
        return all.slice().sort((a, b) => a.lastName.localeCompare(b.lastName));
    }
}
