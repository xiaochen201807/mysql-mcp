import React, { useState } from 'react';
import { Table, Column, ColumnType } from '../types';

interface TableEditorProps {
  tables: Table[];
  setTables: React.Dispatch<React.SetStateAction<Table[]>>;
}

const TableEditor: React.FC<TableEditorProps> = ({ tables, setTables }) => {
  const [activeTableId, setActiveTableId] = useState<string | null>(null);

  const addTable = () => {
    const newTable: Table = {
      id: crypto.randomUUID(),
      name: `table_${tables.length + 1}`,
      columns: [
        { id: crypto.randomUUID(), name: 'id', type: 'INT', nullable: false, isPrimaryKey: true }
      ]
    };
    setTables([...tables, newTable]);
    setActiveTableId(newTable.id);
  };

  const updateTable = (id: string, updates: Partial<Table>) => {
    setTables(tables.map(t => t.id === id ? { ...t, ...updates } : t));
  };

  const addColumn = (tableId: string) => {
    const newCol: Column = {
      id: crypto.randomUUID(),
      name: 'new_column',
      type: 'VARCHAR',
      nullable: true,
      isPrimaryKey: false
    };
    setTables(tables.map(t => {
      if (t.id === tableId) {
        return { ...t, columns: [...t.columns, newCol] };
      }
      return t;
    }));
  };

  const updateColumn = (tableId: string, colId: string, updates: Partial<Column>) => {
    setTables(tables.map(t => {
      if (t.id === tableId) {
        return {
          ...t,
          columns: t.columns.map(c => c.id === colId ? { ...c, ...updates } : c)
        };
      }
      return t;
    }));
  };

  const deleteColumn = (tableId: string, colId: string) => {
    setTables(tables.map(t => {
      if (t.id === tableId) {
        return { ...t, columns: t.columns.filter(c => c.id !== colId) };
      }
      return t;
    }));
  };

  const deleteTable = (id: string) => {
      setTables(tables.filter(t => t.id !== id));
      if (activeTableId === id) setActiveTableId(null);
  };

  return (
    <div className="h-full flex flex-col bg-slate-800 rounded-lg overflow-hidden border border-slate-700">
      <div className="p-4 border-b border-slate-700 flex justify-between items-center bg-slate-900/50">
        <h2 className="font-semibold text-lg text-white">Schema Designer</h2>
        <button
          onClick={addTable}
          className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded text-sm font-medium transition-colors"
        >
          + Add Table
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {tables.length === 0 && (
          <div className="text-center text-slate-500 mt-10">
            <p>No tables defined.</p>
            <p className="text-sm">Click "Add Table" to start designing your schema.</p>
          </div>
        )}

        {tables.map(table => (
          <div key={table.id} className="bg-slate-900 border border-slate-700 rounded-lg overflow-hidden shadow-sm">
            {/* Table Header */}
            <div className="p-3 bg-slate-950 flex gap-3 items-center border-b border-slate-800">
                <input
                    type="text"
                    value={table.name}
                    onChange={(e) => updateTable(table.id, { name: e.target.value })}
                    className="bg-transparent text-blue-400 font-bold border-b border-transparent hover:border-blue-500 focus:border-blue-500 focus:outline-none px-1"
                    placeholder="Table Name"
                />
                 <input
                    type="text"
                    value={table.description || ''}
                    onChange={(e) => updateTable(table.id, { description: e.target.value })}
                    className="bg-transparent text-slate-400 text-sm flex-1 border-b border-transparent hover:border-slate-600 focus:border-slate-500 focus:outline-none px-1"
                    placeholder="Description (optional)"
                />
                <button 
                    onClick={() => deleteTable(table.id)}
                    className="text-slate-500 hover:text-red-400 px-2"
                >
                    ✕
                </button>
            </div>

            {/* Columns List */}
            <div className="p-3 space-y-2">
                {table.columns.map(col => (
                    <div key={col.id} className="flex items-center gap-2 text-sm">
                        <input
                            type="text"
                            value={col.name}
                            onChange={(e) => updateColumn(table.id, col.id, { name: e.target.value })}
                            className="bg-slate-800 text-slate-200 rounded px-2 py-1 w-32 border border-slate-700 focus:border-blue-500 outline-none"
                            placeholder="col_name"
                        />
                        <select
                            value={col.type}
                            onChange={(e) => updateColumn(table.id, col.id, { type: e.target.value as ColumnType })}
                            className="bg-slate-800 text-purple-300 rounded px-2 py-1 w-28 border border-slate-700 focus:border-blue-500 outline-none"
                        >
                            <option value="INT">INT</option>
                            <option value="VARCHAR">VARCHAR</option>
                            <option value="TEXT">TEXT</option>
                            <option value="BOOLEAN">BOOLEAN</option>
                            <option value="DATETIME">DATETIME</option>
                            <option value="FLOAT">FLOAT</option>
                        </select>
                        <label className="flex items-center gap-1 text-slate-400 cursor-pointer select-none">
                            <input
                                type="checkbox"
                                checked={col.isPrimaryKey}
                                onChange={(e) => updateColumn(table.id, col.id, { isPrimaryKey: e.target.checked })}
                                className="rounded bg-slate-700 border-slate-600 text-blue-600 focus:ring-offset-slate-900"
                            />
                            <span className="text-xs">PK</span>
                        </label>
                         <label className="flex items-center gap-1 text-slate-400 cursor-pointer select-none">
                            <input
                                type="checkbox"
                                checked={col.nullable}
                                onChange={(e) => updateColumn(table.id, col.id, { nullable: e.target.checked })}
                                className="rounded bg-slate-700 border-slate-600 text-blue-600 focus:ring-offset-slate-900"
                            />
                            <span className="text-xs">Null</span>
                        </label>
                        <button 
                            onClick={() => deleteColumn(table.id, col.id)}
                            className="ml-auto text-slate-600 hover:text-red-400"
                        >
                            -
                        </button>
                    </div>
                ))}
                <button
                    onClick={() => addColumn(table.id)}
                    className="text-xs text-blue-400 hover:text-blue-300 mt-2 flex items-center gap-1"
                >
                    + Add Column
                </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TableEditor;
