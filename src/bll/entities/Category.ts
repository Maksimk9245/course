import { Entity } from "../../common/types/Entity";

export class Category implements Entity {
    constructor(
        public id: string,
        public name: string,
        public description: string,
        public createdAt: Date = new Date(),
        public updatedAt: Date = new Date()
    ) {}
}
