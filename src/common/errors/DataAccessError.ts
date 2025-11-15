import { DomainError } from "./DomainError";

export class DataAccessError extends DomainError {
    constructor(message: string) {
        super(message);
        this.name = "DataAccessError";
    }
}
