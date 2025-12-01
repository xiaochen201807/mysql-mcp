import React, { useState, useEffect, useMemo } from 'react';
import TableEditor from './components/TableEditor';
import ChatAssistant from './components/ChatAssistant';
import { generateMCPCode } from './utils/mcpGenerator';
import { Table } from './types';

const App: React.FC = () => {
  const [tables, setTables] = useState<Table[]>([
    {
      id: '1',
      name: 'users',
      description: 'System users table',
      columns: [
        { id: '1', name: 'id', type: 'INT', nullable: false, isPrimaryKey: true },
        { id: '2', name: 'email', type: 'VARCHAR', nullable: false, isPrimaryKey: false },
        { id: '3', name: 'created_at', type: 'DATETIME', nullable: false, isPrimaryKey: false }
      ]
    }
  ]);

  const [generatedCode, setGeneratedCode] = useState('');
  const [activeTab, setActiveTab] = useState<'editor' | 'preview'>('editor');
  const [copied, setCopied] = useState(false);

  // Auto-generate code when tables change
  useEffect(() => {
    const code = generateMCPCode(tables);
    setGeneratedCode(code);
  }, [tables]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col font-sans">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 p-4 sticky top-0 z-10 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-white shadow-blue-500/20 shadow-lg">
               M
             </div>
             <div>
                <h1 className="text-xl font-bold text-white tracking-tight">MySQL MCP Builder</h1>
                <p className="text-xs text-slate-400">Generate MCP Servers for Claude & IDEs</p>
             </div>
          </div>
          
          <div className="flex gap-4 text-sm">
             <a href="#" className="text-slate-400 hover:text-white transition-colors">Documentation</a>
             <a href="https://modelcontextprotocol.io" target="_blank" rel="noreferrer" className="text-slate-400 hover:text-blue-400 transition-colors">What is MCP?</a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-4 gap-4 grid grid-cols-1 lg:grid-cols-12 h-[calc(100vh-80px)]">
        
        {/* Left Col: Editor & Preview */}
        <div className="lg:col-span-7 flex flex-col gap-4 h-full overflow-hidden">
            {/* Tabs */}
            <div className="flex bg-slate-900/50 p-1 rounded-lg border border-slate-800 w-fit">
                <button
                    onClick={() => setActiveTab('editor')}
                    className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
                        activeTab === 'editor' ? 'bg-slate-800 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                >
                    Schema Editor
                </button>
                <button
                    onClick={() => setActiveTab('preview')}
                    className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
                        activeTab === 'preview' ? 'bg-slate-800 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                >
                    Generated Code
                </button>
            </div>

            <div className="flex-1 overflow-hidden relative">
                {activeTab === 'editor' ? (
                    <TableEditor tables={tables} setTables={setTables} />
                ) : (
                    <div className="h-full flex flex-col bg-slate-900 rounded-lg border border-slate-700 overflow-hidden">
                         <div className="flex justify-between items-center p-2 bg-slate-950 border-b border-slate-800">
                            <span className="text-xs text-slate-500 px-2 font-mono">index.ts</span>
                            <button 
                                onClick={copyToClipboard}
                                className={`text-xs px-3 py-1.5 rounded transition-all flex items-center gap-1 ${copied ? 'bg-green-600 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'}`}
                            >
                                {copied ? (
                                    <>
                                       <span>✓ Copied</span>
                                    </>
                                ) : (
                                    <>
                                       <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                                       <span>Copy Code</span>
                                    </>
                                )}
                            </button>
                         </div>
                        <pre className="p-4 text-xs font-mono text-blue-100 overflow-auto flex-1 leading-5">
                            {generatedCode}
                        </pre>
                    </div>
                )}
            </div>
        </div>

        {/* Right Col: Assistant */}
        <div className="lg:col-span-5 h-full overflow-hidden flex flex-col gap-2">
            <div className="bg-gradient-to-r from-blue-900/20 to-purple-900/20 border border-blue-900/30 p-3 rounded-lg">
                <h3 className="text-blue-200 font-semibold text-sm mb-1">How to use</h3>
                <ol className="text-xs text-slate-400 list-decimal list-inside space-y-1">
                    <li>Define your tables in the Editor tab.</li>
                    <li>Copy the generated code from the Generated Code tab.</li>
                    <li>Create a folder: <code>npm init -y</code></li>
                    <li>Install deps: <code>npm install @modelcontextprotocol/sdk mysql2 dotenv</code></li>
                    <li>Paste code into <code>index.ts</code> and run with <code>npx tsx index.ts</code></li>
                    <li>Configure your MCP Client (Claude, Cursor) to point to this script.</li>
                </ol>
            </div>
            <div className="flex-1 overflow-hidden">
                 <ChatAssistant currentCode={generatedCode} />
            </div>
        </div>

      </main>
    </div>
  );
};

export default App;
