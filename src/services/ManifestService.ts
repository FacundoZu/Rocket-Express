import type { ManifestRequest, Ship } from '../types/index.js';

export class ManifestService {
    static validateManifest(manifest: ManifestRequest, ship: Ship) {
        const { cargo } = manifest;
        const totalWeight = cargo.reduce((sum: number, item: { weight: number; }) => sum + item.weight, 0);

        const radItems = cargo.filter(i => i.type === 'RAD').length;
        const bioItems = cargo.filter(i => i.type === 'BIO').length;
        const genItems = cargo.filter(i => i.type === 'GEN').length;

        let allowedWeight = ship.maxWeight;
        if (radItems > 2) {
            allowedWeight *= 0.85;
        }

        if (bioItems > 0 && radItems > 0) {
            if (genItems !== bioItems * 2) {
                throw new Error('Protocolo Bio-Hazard: Se requiere exactamente el doble de elementos GEN que de BIO.');
            }
        }

        if (totalWeight > allowedWeight) {
            throw new Error(`Exceso de peso: La carga (${totalWeight}kg) supera el límite permitido (${allowedWeight}kg).`);
        }

        return { totalWeight, allowedWeight, status: 'READY_FOR_TAKEOFF' };
    }
}