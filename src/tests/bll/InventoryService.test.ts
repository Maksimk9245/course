import { InventoryService } from "../../bll/services/InventoryService";
import { IRepository } from "../../dal/interfaces/IRepository";
import { Product } from "../../bll/entities/Product";
import { StockRecord } from "../../bll/entities/StockRecord";
import { WarehouseLocation } from "../../bll/entities/WarehouseLocation";
import { Category } from "../../bll/entities/Category";
import { Supplier } from "../../bll/entities/Supplier";
import { ValidationError } from "../../common/errors/ValidationError";
import { NotFoundError } from "../../common/errors/NotFoundError";

class FakeRepo<T extends { id: string }> implements IRepository<T> {
    data: T[] = [];

    async getAll(): Promise<T[]> {
        return this.data;
    }

    async getById(id: string): Promise<T | null> {
        return this.data.find(d => d.id === id) ?? null;
    }

    async add(entity: T): Promise<void> {
        this.data.push(entity);
    }

    async update(entity: T): Promise<void> {
        const index = this.data.findIndex(d => d.id === entity.id);
        if (index !== -1) this.data[index] = entity;
    }

    async delete(id: string): Promise<void> {
        this.data = this.data.filter(d => d.id !== id);
    }
}
describe("InventoryService", () => {
    let productRepo: FakeRepo<Product>;
    let stockRepo: FakeRepo<StockRecord>;
    let locationRepo: FakeRepo<WarehouseLocation>;
    let categoryRepo: FakeRepo<Category>;
    let supplierRepo: FakeRepo<Supplier>;
    let service: InventoryService;

    beforeEach(() => {
        productRepo = new FakeRepo<Product>();
        stockRepo = new FakeRepo<StockRecord>();
        locationRepo = new FakeRepo<WarehouseLocation>();
        categoryRepo = new FakeRepo<Category>();
        supplierRepo = new FakeRepo<Supplier>();
        service = new InventoryService(
            categoryRepo,
            productRepo,
            locationRepo,
            stockRepo,
            supplierRepo
        );
    });
    test("addCategory створює категорію (AAA)", async () => {
        const name = "Електроніка";
        const cat = await service.addCategory(name, "Опис");
        expect(cat.id).toBeDefined();
        expect(cat.name).toBe(name);
        expect(categoryRepo.data.length).toBe(1);
    });
    test("addProduct кидає ValidationError при пустому імені", async () => {
        const category = new Category("c1", "Техніка", "", new Date(), new Date());
        await categoryRepo.add(category);
        await expect(
            service.addProduct("", "SKU1", "Lenovo", "c1", 100)
        ).rejects.toThrow(ValidationError);
    });
    test("increaseStock збільшує залишок", async () => {
        const category = new Category("c1", "Техніка", "", new Date(), new Date());
        await categoryRepo.add(category);

        const product = new Product(
            "p1",
            "Ноутбук",
            "SKU1",
            "Lenovo",
            "c1",
            1000,
            new Date(),
            new Date()
        );
        await productRepo.add(product);

        const loc = new WarehouseLocation(
            "l1",
            "A-01",
            "Полка 1",
            new Date(),
            new Date()
        );
        await locationRepo.add(loc);
        await service.increaseStock("p1", "l1", 5);
        expect(stockRepo.data.length).toBe(1);
        expect(stockRepo.data[0].quantity).toBe(5);
    });

    test("decreaseStock кидає ValidationError при нестачі товару", async () => {
        const category = new Category("c1", "Техніка", "", new Date(), new Date());
        await categoryRepo.add(category);

        const product = new Product(
            "p1",
            "Ноутбук",
            "SKU1",
            "Lenovo",
            "c1",
            1000,
            new Date(),
            new Date()
        );
        await productRepo.add(product);

        const loc = new WarehouseLocation(
            "l1",
            "A-01",
            "Полка 1",
            new Date(),
            new Date()
        );
        await locationRepo.add(loc);

        const stock = new StockRecord(
            "s1",
            "p1",
            "l1",
            2,
            new Date(),
            new Date()
        );
        await stockRepo.add(stock);
        await expect(
            service.decreaseStock("p1", "l1", 5)
        ).rejects.toThrow(ValidationError);
    });
    test("decreaseStock кидає NotFoundError, якщо запису немає", async () => {
        await expect(
            service.decreaseStock("pX", "lX", 1)
        ).rejects.toThrow(NotFoundError);
    });
});
