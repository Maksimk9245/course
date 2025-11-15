import { Entity } from "../../common/types/Entity";

export class WarehouseLocation implements Entity {
    constructor(
        public id: string,
        public code: string,
        public description: string,
        public createdAt: Date = new Date(),
        public updatedAt: Date = new Date()
    ) {}
}
