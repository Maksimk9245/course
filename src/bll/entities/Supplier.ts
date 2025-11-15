import { Entity } from "../../common/types/Entity";

export class Supplier implements Entity {
    constructor(
        public id: string,
        public firstName: string,
        public lastName: string,
        public phone: string,
        public company: string,
        public createdAt: Date = new Date(),
        public updatedAt: Date = new Date()
    ) {}
}
