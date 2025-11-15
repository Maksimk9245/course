import { promises as fs } from "fs";
import { IRepository } from "../interfaces/IRepository";
import { DataAccessError } from "../../common/errors/DataAccessError";

export class JsonFileRepository<T extends { id: string }> implements IRepository<T> {
    constructor(private filePath: string) {}

    private async readData(): Promise<T[]> {
        try {
            const content = await fs.readFile(this.filePath, "utf-8");
            return JSON.parse(content) as T[];
        } catch (err: any) {
            if (err.code === "ENOENT") {
                return [];
            }
            throw new DataAccessError("Помилка читання файлу даних: " + err.message);
        }
    }

    private async writeData(data: T[]): Promise<void> {
        try {
            await fs.writeFile(this.filePath, JSON.stringify(data, null, 2), "utf-8");
        } catch (err: any) {
            throw new DataAccessError("Помилка запису файлу даних: " + err.message);
        }
    }

    async getAll(): Promise<T[]> {
        return this.readData();
    }

    async getById(id: string): Promise<T | null> {
        const data = await this.readData();
        return data.find(e => e.id === id) ?? null;
    }

    async add(entity: T): Promise<void> {
        const data = await this.readData();
        if (data.some(e => e.id === entity.id)) {
            throw new DataAccessError(`Об'єкт з id ${entity.id} вже існує`);
        }
        data.push(entity);
        await this.writeData(data);
    }

    async update(entity: T): Promise<void> {
        const data = await this.readData();
        const index = data.findIndex(e => e.id === entity.id);
        if (index === -1) {
            throw new DataAccessError(`Об'єкт з id ${entity.id} не знайдено`);
        }
        data[index] = entity;
        await this.writeData(data);
    }

    async delete(id: string): Promise<void> {
        const data = await this.readData();
        const newData = data.filter(e => e.id !== id);
        await this.writeData(newData);
    }
}
