declare module 'sql.js' {
  export interface SqlJsStatic {
    Database: typeof Database;
  }

  export interface QueryExecResult {
    columns: string[];
    values: (string | number | null | Uint8Array)[][];
  }

  export interface ParamsObject {
    [key: string]: string | number | null | Uint8Array;
  }

  export type BindParams =
    | (string | number | null | Uint8Array)[]
    | ParamsObject;

  export interface Statement {
    bind(params?: BindParams): boolean;
    step(): boolean;
    getAsObject(params?: BindParams): Record<string, string | number | null | Uint8Array>;
    get(params?: BindParams): (string | number | null | Uint8Array)[];
    run(params?: BindParams): void;
    free(): boolean;
    reset(): void;
  }

  export class Database {
    constructor(data?: ArrayLike<number> | Buffer | null);
    run(sql: string, params?: BindParams): Database;
    exec(sql: string, params?: BindParams): QueryExecResult[];
    each(
      sql: string,
      params: BindParams,
      callback: (row: Record<string, unknown>) => void,
      done: () => void,
    ): Database;
    prepare(sql: string): Statement;
    export(): Uint8Array;
    close(): void;
    getRowsModified(): number;
  }

  export default function initSqlJs(config?: {
    locateFile?: (filename: string) => string;
  }): Promise<SqlJsStatic>;
}
