export interface IRepository<T extends { id: string }> {
    getAll(): Promise<T[]>;
    getById(id: string): Promise<T | null>;
    add(entity: T): Promise<void>;
    update(entity: T): Promise<void>;
    delete(id: string): Promise<void>;
}
