export interface Bottle {
  id: string;
  name: string;
  category: string;
  fullVolumeMl: number;
  imageUrl: string;
  price: number; // Cost of bottle in INR
  currentLevelPercent?: number; // Last known level
  expectedLevelPercent?: number; // Calculated from sales
}

export interface AuditRecord {
  id: string;
  bottleId: string;
  timestamp: number;
  recordedLevelPercent: number; // 0.0 to 1.0
  variance: number; // Difference between expected and actual
  isSynced: boolean;
}

export interface Expense {
  id: string;
  itemName: string;
  amount: number;
  quantity: number; // kg or liters
  unit: string;
  timestamp: number;
}

export interface AppSettings {
  dailyFixedCost: number;
  todaySales: number;
  estimatedCogs: number; // Cost of Goods Sold
}

export enum AppView {
  DASHBOARD = 'DASHBOARD',
  AUDIT = 'AUDIT',
  KITCHEN = 'KITCHEN',
}

// Mock Data Types
export const MOCK_BOTTLES: Bottle[] = [
  {
    id: 'b1',
    name: 'Black Dog Reserve',
    category: 'Whisky',
    fullVolumeMl: 750,
    price: 2800,
    imageUrl: 'https://picsum.photos/400/800?random=1',
    currentLevelPercent: 0.8,
    expectedLevelPercent: 0.75, // Sales suggest it should be here
  },
  {
    id: 'b2',
    name: 'Grey Goose Vodka',
    category: 'Vodka',
    fullVolumeMl: 1000,
    price: 5500,
    imageUrl: 'https://picsum.photos/400/800?random=2',
    currentLevelPercent: 0.4,
    expectedLevelPercent: 0.4,
  },
  {
    id: 'b3',
    name: 'Bombay Sapphire',
    category: 'Gin',
    fullVolumeMl: 750,
    price: 3200,
    imageUrl: 'https://picsum.photos/400/800?random=3',
    currentLevelPercent: 0.2,
    expectedLevelPercent: 0.25, // Theft potential here
  },
  {
    id: 'b4',
    name: 'Bacardi Carta Blanca',
    category: 'Rum',
    fullVolumeMl: 750,
    price: 1800,
    imageUrl: 'https://picsum.photos/400/800?random=4',
    currentLevelPercent: 0.9,
    expectedLevelPercent: 0.88,
  },
];