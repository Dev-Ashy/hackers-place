// ============================================================================
// VIRTUAL DATABASE - Simulated databases on machines
// ============================================================================
// Supports MySQL/PostgreSQL-like queries for SQL injection simulation.
// ============================================================================

import type { SimulatedDatabase, DatabaseTable, DatabaseEngine } from '../types/machine.js';

export class VirtualDatabase {
  private databases: Map<string, SimulatedDatabase>;

  constructor(databases: SimulatedDatabase[]) {
    this.databases = new Map();
    for (const db of databases) {
      this.databases.set(db.name, JSON.parse(JSON.stringify(db)));
    }
  }

  // ---------------------------------------------------------------------------
  // Query Operations
  // ---------------------------------------------------------------------------

  getByName(name: string): SimulatedDatabase | undefined {
    return this.databases.get(name);
  }

  getAll(): SimulatedDatabase[] {
    return Array.from(this.databases.values());
  }

  // ---------------------------------------------------------------------------
  // Table Operations
  // ---------------------------------------------------------------------------

  getTable(dbName: string, tableName: string): DatabaseTable | undefined {
    const db = this.databases.get(dbName);
    if (!db) return undefined;
    return db.tables.find((t) => t.name === tableName);
  }

  getTableNames(dbName: string): string[] {
    const db = this.databases.get(dbName);
    if (!db) return [];
    return db.tables.map((t) => t.name);
  }

  getRowCount(dbName: string, tableName: string): number {
    const table = this.getTable(dbName, tableName);
    return table?.rows.length ?? 0;
  }

  // ---------------------------------------------------------------------------
  // SQL-like Query Execution (simplified)
  // ---------------------------------------------------------------------------

  /**
   * Execute a simplified SQL query. Supports basic SELECT, UNION, SLEEP, error-based injection.
   * This is intentionally limited to what students need for SQLi practice.
   */
  executeQuery(dbName: string, query: string): QueryResult {
    const db = this.databases.get(dbName);
    if (!db) {
      return { success: false, error: `Unknown database: ${dbName}`, rows: [], columns: [] };
    }

    const normalized = query.trim().toLowerCase();

    // SLEEP() simulation - return duration without actually sleeping
    const sleepMatch = normalized.match(/sleep\(\s*(\d+)\s*\)/i);
    if (sleepMatch) {
      const ms = parseInt(sleepMatch[1]) * 1000;
      return { success: true, rows: [], columns: [], duration: ms };
    }

    // Error-based injection detection
    const errorResult = this.checkErrorBasedInjection(query);
    if (errorResult) return errorResult;

    // SELECT query
    if (normalized.startsWith('select')) {
      return this.executeSelect(db, query);
    }

    // SHOW TABLES
    if (normalized === 'show tables' || normalized.startsWith('show tables')) {
      return {
        success: true,
        columns: ['Tables_in_' + dbName],
        rows: db.tables.map((t) => [t.name]),
      };
    }

    // DESCRIBE / SHOW COLUMNS
    if (normalized.startsWith('describe ') || normalized.startsWith('show columns from')) {
      const tableName = normalized.includes('from')
        ? query.split(/from/i)[1]?.trim()
        : query.split(/\s+/)[1];
      const table = db.tables.find((t) => t.name === tableName);
      if (!table) {
        return { success: false, error: `Unknown table: ${tableName}`, rows: [], columns: [] };
      }
      return {
        success: true,
        columns: ['Field', 'Type', 'Null', 'Key'],
        rows: table.columns.map((c) => [c, 'varchar(255)', 'YES', '']),
      };
    }

    // VERSION()
    if (normalized.includes('version()')) {
      const versionMap: Record<DatabaseEngine, string> = {
        mysql: '5.7.34-0ubuntu0.18.04.1',
        postgres: '12.5 (Ubuntu 12.5-0ubuntu0.20.04.1)',
        mongodb: '4.4.2',
        sqlite: '3.34.0',
      };
      return {
        success: true,
        columns: ['version()'],
        rows: [[versionMap[db.engine] ?? 'unknown']],
      };
    }

    return {
      success: false,
      error: `Unsupported query: ${query}`,
      rows: [],
      columns: [],
    };
  }

  // ---------------------------------------------------------------------------
  // Injection Simulation
  // ---------------------------------------------------------------------------

  /**
   * Simulate SQL injection. Takes user input and a vulnerable query template.
   * Returns the modified query result as if injection succeeded.
   */
  simulateInjection(
    dbName: string,
    template: string,
    injectableParam: string,
    injectionPayload: string
  ): QueryResult {
    const db = this.databases.get(dbName);
    if (!db) {
      return { success: false, error: `Unknown database: ${dbName}`, rows: [], columns: [] };
    }

    // The vulnerable query uses string interpolation
    // e.g. "SELECT * FROM users WHERE username='$input' AND password='$input'"
    // If injection: "' OR 1=1 --" becomes "SELECT * FROM users WHERE username='' OR 1=1 --' AND password=''"

    // For UNION-based injection, extract the column count from the injection
    if (injectionPayload.toLowerCase().includes('union')) {
      const unionMatch = injectionPayload.match(/union\s+(?:all\s+)?select\s+(.+)/i);
      if (unionMatch) {
        const columns = unionMatch[1].split(',').map((c) => c.trim());
        // Return fake data matching the column count
        return {
          success: true,
          columns: columns.map((_, i) => `col${i}`),
          rows: columns.map((c) => [c]),
        };
      }
    }

    // For boolean-based injection (OR 1=1), return all rows
    if (injectionPayload.includes('OR') && injectionPayload.includes('1=1')) {
      // Find the first table and return its data
      for (const table of db.tables) {
        if (table.rows.length > 0) {
          return {
            success: true,
            columns: table.columns,
            rows: table.rows,
          };
        }
      }
    }

    // Default: return empty result
    return {
      success: true,
      columns: ['result'],
      rows: [['injection successful']],
    };
  }

  // ---------------------------------------------------------------------------
  // Serialization
  // ---------------------------------------------------------------------------

  getState(): SimulatedDatabase[] {
    return Array.from(this.databases.values()).map((db) => ({
      ...JSON.parse(JSON.stringify(db)),
      password: undefined, // Never serialize DB passwords to external consumers
    }));
  }

  /**
   * Return all databases with passwords intact — used internally by Machine.toDefinition()
   * for session isolation (cloning). DB credentials must survive clone for connection sim.
   */
  getAllCloned(): SimulatedDatabase[] {
    return JSON.parse(JSON.stringify(Array.from(this.databases.values())));
  }

  // ---------------------------------------------------------------------------
  // Private Helpers
  // ---------------------------------------------------------------------------

  private stripComments(query: string): string {
    let clean = query;
    // Strip /* ... */ block comments (including newlines)
    clean = clean.replace(/\/\*[\s\S]*?\*\//g, '');
    // Strip -- single-line comments (to end of line)
    clean = clean.replace(/--.*$/gm, '');
    // Strip # single-line comments (MySQL style)
    clean = clean.replace(/#.*$/gm, '');
    return clean.trim();
  }

  private checkErrorBasedInjection(query: string): QueryResult | null {
    const upper = query.toUpperCase();
    if (
      upper.includes('EXTRACTVALUE') ||
      upper.includes('UPDATEXML') ||
      upper.includes('EXPERIMENTAL_HASHGROUPCONCAT')
    ) {
      // Extract a meaningful fragment from the query for the error message
      const fragment = query.substring(0, 60).replace(/['";]/g, '');
      return {
        success: true,
        columns: ['error'],
        rows: [[`XPATH syntax error: '#CYBER{${fragment}}'`]],
      };
    }
    return null;
  }

  private executeSelect(db: SimulatedDatabase, query: string): QueryResult {
    const cleanQuery = this.stripComments(query);

    // Check for SLEEP() within SELECT
    const sleepMatch = cleanQuery.match(/sleep\(\s*(\d+)\s*\)/i);
    if (sleepMatch) {
      const ms = parseInt(sleepMatch[1]) * 1000;
      return { success: true, rows: [], columns: [], duration: ms };
    }

    // Simplified SQL parser for basic SELECT statements
    const fromMatch = cleanQuery.match(/from\s+(\w+)/i);
    if (!fromMatch) {
      return { success: false, error: 'Invalid SELECT query', rows: [], columns: [] };
    }

    const tableName = fromMatch[1];
    const table = db.tables.find((t) => t.name === tableName);
    if (!table) {
      return { success: false, error: `Unknown table: ${tableName}`, rows: [], columns: [] };
    }

    // Parse columns
    const selectMatch = cleanQuery.match(/select\s+(.+?)\s+from/i);
    let columns = table.columns;
    if (selectMatch && selectMatch[1].trim() !== '*') {
      columns = selectMatch[1].split(',').map((c) => c.trim());
    }

    // ORDER BY column enumeration: error when N exceeds the column count
    const orderMatch = cleanQuery.match(/order\s+by\s+(\d+)/i);
    if (orderMatch) {
      const n = parseInt(orderMatch[1]);
      if (n > columns.length) {
        return {
          success: false,
          error: `Unknown column '${n}' in 'order clause'`,
          columns: [],
          rows: [],
        };
      }
    }

    // Parse WHERE clause (simplified)
    const whereMatch = cleanQuery.match(/where\s+(.+?)(?:\s+order|\s+limit|\s+union|$)/i);
    let rows = table.rows;

    if (whereMatch) {
      const whereClause = whereMatch[1].trim();
      const hasOr = /\bor\b/i.test(whereClause);

      if (hasOr) {
        // OR-based injection: if any condition is true, row passes
        const orParts = whereClause.split(/\s+or\s+/i);
        rows = rows.filter((row) => {
          return orParts.some((part) => {
            const conditions = this.parseWhereClause(part, table, db);
            if (conditions.length === 0) return true; // bare OR branch = always true
            return conditions.every((cond) => this.evaluateCondition(cond, row, table));
          });
        });
      } else {
        const conditions = this.parseWhereClause(whereClause, table, db);
        rows = rows.filter((row) => {
          return conditions.every((cond) => this.evaluateCondition(cond, row, table));
        });
      }
    }

    // Parse LIMIT
    const limitMatch = cleanQuery.match(/limit\s+(\d+)/i);
    if (limitMatch) {
      rows = rows.slice(0, parseInt(limitMatch[1]));
    }

    // Map columns to indices
    const columnIndices = columns.map((col) => {
      const idx = table.columns.indexOf(col);
      return idx >= 0 ? idx : -1;
    });

    const projectedRows = rows.map((row) =>
      columnIndices.map((idx) => (idx >= 0 ? row[idx] : null))
    );

    // UNION SELECT support: extract additional rows from UNION clause
    const unionRows = this.extractUnionRows(cleanQuery);

    const allRows = unionRows.length > 0 ? [...projectedRows, ...unionRows] : projectedRows;

    return {
      success: true,
      columns,
      rows: allRows,
    };
  }

  private extractUnionRows(query: string): any[][] {
    const unionMatch = query.match(/union\s+(?:all\s+)?select\s+([\s\S]+?)$/i);
    if (!unionMatch) return [];

    const selectList = unionMatch[1].trim();

    // UNION SELECT col1,col2,... FROM other_table — fetch real data
    const fromMatch = selectList.match(/^(.+?)\s+from\s+(\w+)\s*$/i);
    if (fromMatch) {
      const cols = fromMatch[1].split(',').map((c) => c.trim());
      const table = this.findTable(fromMatch[2]);
      if (table) {
        const indices = cols.map((col) => {
          const idx = table.columns.indexOf(col);
          return { col, idx };
        });
        return table.rows.map((row) =>
          indices.map(({ col, idx }) => (idx >= 0 ? row[idx] : this.parseLiteralValue(col)))
        );
      }
      return [];
    }

    const values = this.parseValueList(selectList);
    if (values.length === 0) return [];
    return [values];
  }

  private findTable(name: string): DatabaseTable | undefined {
    for (const db of this.databases.values()) {
      const table = db.tables.find((t) => t.name === name);
      if (table) return table;
    }
    return undefined;
  }

  private parseValueList(list: string): any[] {
    const values: any[] = [];
    let depth = 0;
    let current = '';

    for (let i = 0; i < list.length; i++) {
      const ch = list[i];
      if (ch === '(') depth++;
      else if (ch === ')') depth--;
      else if (ch === ',' && depth === 0) {
        values.push(this.parseLiteralValue(current.trim()));
        current = '';
        continue;
      }
      current += ch;
    }
    if (current.trim()) {
      values.push(this.parseLiteralValue(current.trim()));
    }

    return values;
  }

  private parseLiteralValue(raw: string): any {
    // Handle function calls that produce a value, e.g. database(), user()
    const fnMatch = raw.match(/^(\w+)\(\s*\)$/i);
    if (fnMatch) {
      const fn = fnMatch[1].toLowerCase();
      if (fn === 'database' || fn === 'user' || fn === 'current_user' || fn === 'version') {
        return `<${fn}()>`;
      }
      return raw;
    }

    // String literal
    const strMatch = raw.match(/^'(.*)'$/);
    if (strMatch) return strMatch[1];

    const strMatch2 = raw.match(/^"(.*)"$/);
    if (strMatch2) return strMatch2[1];

    // Numeric
    if (/^-?\d+(\.\d+)?$/.test(raw)) {
      return Number(raw);
    }

    // NULL
    if (raw.toUpperCase() === 'NULL') return null;

    return raw;
  }

  private parseWhereClause(
    clause: string,
    table?: DatabaseTable,
    db?: SimulatedDatabase
  ): WhereCondition[] {
    const conditions: WhereCondition[] = [];
    // Split by AND
    const parts = clause.split(/\s+and\s+/i);
    for (const part of parts) {
      const trimmed = part.trim();
      // Detect always-true conditions like: 1=1, 1'='1, '1'='1', 'a'='a'
      if (/^'?1'?\s*=\s*'?1'?$/.test(trimmed) || /^'?a'?\s*=\s*'?a'?$/.test(trimmed)) {
        continue; // Skip — treated as always-true via empty conditions
      }
      // Match: column operator value (handles quoted strings and subqueries)
      const match = part.match(
        /(\w+)\s*(=|!=|<>|>|<|>=|<=|like)\s*(.+)/i
      );
      if (match) {
        let op = match[2].toLowerCase();
        if (op === '<>') op = '!=';

        let rawValue = match[3].trim();

        // Subquery in WHERE condition: e.g. id=(SELECT 1)
        if (rawValue.startsWith('(') && table && db) {
          const subQuery = rawValue.slice(1, -1); // strip outer parens
          if (subQuery.toUpperCase().startsWith('SELECT')) {
            const subResult = this.executeSelect(db, subQuery);
            if (subResult.success && subResult.rows.length > 0) {
              rawValue = String(subResult.rows[0][0]);
            }
          }
        }

        // Strip surrounding quotes from the value
        const cleaned = rawValue.replace(/^['"]|['"]$/g, '');

        conditions.push({
          column: match[1],
          operator: op as any,
          value: cleaned,
        });
      }
    }
    return conditions;
  }

  private evaluateCondition(cond: WhereCondition, row: any[], table: DatabaseTable): boolean {
    const colIndex = table.columns.indexOf(cond.column);
    if (colIndex === -1) return false;
    const value = String(row[colIndex]);
    switch (cond.operator) {
      case '=': return value === cond.value;
      case '!=': return value !== cond.value;
      case 'LIKE': return value.includes(cond.value.replace(/%/g, ''));
      case '>': return Number(value) > Number(cond.value);
      case '<': return Number(value) < Number(cond.value);
      default: return false;
    }
  }
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface WhereCondition {
  column: string;
  operator: '=' | '!=' | '>' | '<' | '>=' | '<=' | 'LIKE';
  value: string;
}

export interface QueryResult {
  success: boolean;
  columns: string[];
  rows: any[][];
  error?: string;
  duration?: number;
}
