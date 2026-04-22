import type { Ship } from '../types/index.js';

export class ShipRepository {
    private static ships: Ship[] = [
        { id: 'orion', maxWeight: 1000 },
        { id: 'enterprise', maxWeight: 5000 },
        { id: 'discovery', maxWeight: 10000 },
    ];

    static async findById(id: string): Promise<Ship | null> {
        await new Promise(resolve => setTimeout(resolve, 100));
        return this.ships.find(s => s.id === id) || null;
    }
}