export type ColumnType = 'INT' | 'VARCHAR' | 'TEXT' | 'BOOLEAN' | 'DATETIME' | 'FLOAT';

export interface Column {
  id: string;
  name: string;
  type: ColumnType;
  nullable: boolean;
  isPrimaryKey: boolean;
}

export interface Table {
  id: string;
  name: string;
  columns: Column[];
  description?: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}
