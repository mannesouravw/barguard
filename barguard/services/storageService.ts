import { AuditRecord, Expense, AppSettings } from '../types';

const AUDIT_KEY = 'barguard_audits';
const EXPENSE_KEY = 'barguard_expenses';
const SETTINGS_KEY = 'barguard_settings';

export const saveAuditLocally = (audit: AuditRecord): void => {
  const existing = getLocalAudits();
  const updated = [...existing, audit];
  localStorage.setItem(AUDIT_KEY, JSON.stringify(updated));
};

export const getLocalAudits = (): AuditRecord[] => {
  const data = localStorage.getItem(AUDIT_KEY);
  return data ? JSON.parse(data) : [];
};

export const clearSyncedAudits = (): void => {
  localStorage.removeItem(AUDIT_KEY);
};

export const saveExpenseLocally = (expense: Expense): void => {
  const existing = getLocalExpenses();
  const updated = [...existing, expense];
  localStorage.setItem(EXPENSE_KEY, JSON.stringify(updated));
};

export const getLocalExpenses = (): Expense[] => {
  const data = localStorage.getItem(EXPENSE_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveAppSettings = (settings: AppSettings): void => {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
};

export const getAppSettings = (): AppSettings => {
  const data = localStorage.getItem(SETTINGS_KEY);
  // Default values if not set
  return data ? JSON.parse(data) : {
    dailyFixedCost: 5000,
    todaySales: 24500,
    estimatedCogs: 8000
  };
};