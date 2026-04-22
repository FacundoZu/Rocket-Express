export type CargoType = 'RAD' | 'BIO' | 'GEN';

export interface CargoItem {
  id: string;
  weight: number;
  type: CargoType;
}

export interface ManifestRequest {
  shipId: string;
  cargo: CargoItem[];
}

export interface Ship {
  id: string;
  maxWeight: number;
}