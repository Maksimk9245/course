import { Entity } from "../../common/types/Entity";

export class Product implements Entity {
    constructor(
        public id: string,
        public name: string,
        public sku: string,
        public brand: string,
        public categoryId: string,
        public unitPrice: number,
        public createdAt: Date = new Date(),
        public updatedAt: Date = new Date()
    ) {}
}
