import { Entity } from "../../common/types/Entity";

export class StockRecord implements Entity {
    constructor(
        public id: string,
        public productId: string,
        public locationId: string,
        public quantity: number,
        public createdAt: Date = new Date(),
        public updatedAt: Date = new Date()
    ) {}
}
