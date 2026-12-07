export interface Issue { rule: string; severity: 'error' | 'warning'; path: string; message: string; expected?: unknown; actual?: unknown }
export interface Report { schemaVersion: 1; passed: boolean; errors: number; warnings: number; issues: Issue[] }
export interface Options { digits?: 'persian' | 'any'; ignorePaths?: string[] }
export function inspectText(value: unknown, path?: string, options?: Options): Issue[];
export function auditCatalog(source: unknown, target: unknown, options?: Options): Report;
export function auditJalali(formatter?: Pick<Intl.DateTimeFormat, 'formatToParts'>): Report;
export function report(issues: Issue[]): Report;
