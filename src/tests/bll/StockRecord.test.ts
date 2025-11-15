import { StockRecord } from "../../bll/entities/StockRecord";

describe("StockRecord entity", () => {
    test("создание с положительным количеством (AAA)", () => {
        const now = new Date();
        const stock = new StockRecord("s1", "p1", "l1", 10, now, now);
        expect(stock.quantity).toBe(10);
        expect(stock.productId).toBe("p1");
    });
    test("количество может быть нулевым", () => {
        const stock = new StockRecord("s2", "p1", "l1", 0);
        expect(stock.quantity).toBe(0);
    });
});
