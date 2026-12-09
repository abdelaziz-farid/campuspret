export const MAX_LOANS = 2;
export const LOAN_DAYS = 7;

export function canBorrow(activeLoans: number): boolean {
  return activeLoans < MAX_LOANS;
}

export function dueDate(from = new Date()): Date {
  return new Date(from.getTime() + LOAN_DAYS * 24 * 60 * 60 * 1000);
}