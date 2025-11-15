import { JsonFileRepository } from "../../dal/file/JsonFileRepository";
import { Product } from "../../bll/entities/Product";
import { StockRecord } from "../../bll/entities/StockRecord";
import { WarehouseLocation } from "../../bll/entities/WarehouseLocation";
import { Category } from "../../bll/entities/Category";
import { Supplier } from "../../bll/entities/Supplier";
import { InventoryService } from "../../bll/services/InventoryService";
import { ConsoleMenu } from "./menu";

const categoryRepo = new JsonFileRepository<Category>("data/categories.json");
const productRepo = new JsonFileRepository<Product>("data/products.json");
const locationRepo = new JsonFileRepository<WarehouseLocation>("data/locations.json");
const stockRepo = new JsonFileRepository<StockRecord>("data/stock.json");
const supplierRepo = new JsonFileRepository<Supplier>("data/suppliers.json");

const inventoryService = new InventoryService(
    categoryRepo,
    productRepo,
    locationRepo,
    stockRepo,
    supplierRepo
);

const menu = new ConsoleMenu(inventoryService);
menu.start();
