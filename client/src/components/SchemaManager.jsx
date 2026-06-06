import { useState } from 'react';
import { Table, Key, Link2, Plus, FolderOpen, ArrowRight, X, Info } from 'lucide-react';

export default function SchemaManager({ activeSchema, onAddSchema }) {
  const [expandedTable, setExpandedTable] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newDbName, setNewDbName] = useState('');
  const [newDbDesc, setNewDbDesc] = useState('');
  
  // Custom schema creator simple form state
  const [tablesInput, setTablesInput] = useState([
    { name: 'Users', description: 'App user accounts', columns: [{ name: 'id', type: 'INTEGER', isPrimaryKey: true, description: 'ID' }] }
  ]);

  const toggleTable = (tableName) => {
    if (expandedTable === tableName) {
      setExpandedTable(null);
    } else {
      setExpandedTable(tableName);
    }
  };

  const handleAddTable = () => {
    setTablesInput([
      ...tablesInput,
      { name: '', description: '', columns: [{ name: 'id', type: 'INTEGER', isPrimaryKey: true, description: 'ID' }] }
    ]);
  };

  const handleRemoveTable = (index) => {
    setTablesInput(tablesInput.filter((_, i) => i !== index));
  };

  const handleTableChange = (index, field, value) => {
    const updated = [...tablesInput];
    updated[index][field] = value;
    setTablesInput(updated);
  };

  const handleAddColumn = (tableIndex) => {
    const updated = [...tablesInput];
    updated[tableIndex].columns.push({ name: '', type: 'VARCHAR(50)', isPrimaryKey: false, description: '' });
    setTablesInput(updated);
  };

  const handleColumnChange = (tableIndex, colIndex, field, value) => {
    const updated = [...tablesInput];
    updated[tableIndex].columns[colIndex][field] = value;
    setTablesInput(updated);
  };

  const handleSubmitSchema = () => {
    if (!newDbName.trim()) return alert('Database name is required');
    
    const validTables = tablesInput.filter(t => t.name.trim());
    if (validTables.length === 0) return alert('At least one table is required');

    onAddSchema({
      name: newDbName,
      description: newDbDesc,
      tables: validTables.map(t => ({
        ...t,
        columns: t.columns.filter(c => c.name.trim())
      }))
    });

    // Reset
    setNewDbName('');
    setNewDbDesc('');
    setTablesInput([{ name: 'Users', description: '', columns: [{ name: 'id', type: 'INTEGER', isPrimaryKey: true, description: 'ID' }] }]);
    setShowAddModal(false);
  };

  return (
    <div className="flex flex-col h-full bg-dark-900/40 border border-white/5 rounded-2xl overflow-hidden">
      {/* Schema Header */}
      <div className="p-4 border-b border-white/5 bg-dark-900/60 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FolderOpen className="w-4 h-4 text-brand-400" />
          <h2 className="text-sm font-bold text-white m-0">Database Tables</h2>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="p-1.5 rounded-lg bg-brand-600/10 border border-brand-500/20 text-brand-400 hover:bg-brand-600/20 transition-all flex items-center gap-1 text-[11px] font-bold"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Schema</span>
        </button>
      </div>

      {/* Database Description */}
      {activeSchema && (
        <div className="p-4 bg-dark-950/20 border-b border-white/5">
          <h3 className="text-xs font-extrabold text-brand-400 uppercase tracking-wider mb-1">
            {activeSchema.name}
          </h3>
          <p className="text-[11px] text-dark-400 leading-relaxed">
            {activeSchema.description || 'No description loaded.'}
          </p>
        </div>
      )}

      {/* Tables List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {activeSchema?.tables.map((table) => {
          const isExpanded = expandedTable === table.name;
          return (
            <div 
              key={table.name} 
              className={`rounded-xl border transition-all overflow-hidden ${
                isExpanded 
                  ? 'bg-dark-900/80 border-brand-500/30 shadow-md' 
                  : 'bg-dark-900/20 border-white/5 hover:border-white/10'
              }`}
            >
              {/* Table Trigger Header */}
              <button
                onClick={() => toggleTable(table.name)}
                className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-white/5 transition-all"
              >
                <div className="flex items-center gap-3">
                  <Table className="w-4 h-4 text-fuchsia-400" />
                  <div>
                    <h4 className="text-xs font-bold text-white">{table.name}</h4>
                    <p className="text-[10px] text-dark-500 truncate max-w-[200px]">
                      {table.description || `${table.columns.length} columns`}
                    </p>
                  </div>
                </div>
                <ArrowRight className={`w-3.5 h-3.5 text-dark-400 transition-transform ${isExpanded ? 'rotate-90 text-brand-400' : ''}`} />
              </button>

              {/* Table Column Details */}
              {isExpanded && (
                <div className="border-t border-white/5 bg-dark-950/40 p-3 space-y-1.5">
                  <div className="grid grid-cols-12 text-[9px] font-bold text-dark-400 uppercase tracking-wider px-2 pb-1 border-b border-white/5">
                    <span className="col-span-5">Column Name</span>
                    <span className="col-span-4">Type</span>
                    <span className="col-span-3 text-right">Keys</span>
                  </div>
                  
                  <div className="space-y-1">
                    {table.columns.map((col) => (
                      <div 
                        key={col.name} 
                        className="grid grid-cols-12 items-center text-xs px-2 py-1.5 rounded hover:bg-white/5"
                        title={col.description || 'No column description'}
                      >
                        <span className="col-span-5 font-semibold text-dark-200 truncate flex items-center gap-1">
                          {col.name}
                          {col.description && (
                            <span className="cursor-help text-dark-500" title={col.description}>
                              <Info className="w-3 h-3 inline" />
                            </span>
                          )}
                        </span>
                        <span className="col-span-4 font-mono text-[10px] text-dark-400">{col.type}</span>
                        <span className="col-span-3 flex justify-end gap-1.5">
                          {col.isPrimaryKey && (
                            <Key className="w-3 h-3 text-amber-400" title="Primary Key" />
                          )}
                          {col.isForeignKey && (
                            <Link2 className="w-3 h-3 text-cyan-400" title={`Foreign Key: References ${col.referencesTable}(${col.referencesColumn})`} />
                          )}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Create Custom Schema Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-2xl bg-dark-900 border border-white/10 rounded-2xl overflow-hidden shadow-2xl animate-slide-up flex flex-col max-h-[85vh]">
            {/* Modal Header */}
            <div className="p-4 border-b border-white/10 flex items-center justify-between bg-dark-950/60">
              <div className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-brand-400" />
                <h3 className="text-md font-bold text-white">Create Custom Database Schema</h3>
              </div>
              <button 
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg hover:bg-white/5 text-dark-400 hover:text-white transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {/* DB Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] font-bold text-dark-400 uppercase block mb-1">Database Name</label>
                  <input
                    type="text"
                    placeholder="e.g. LibraryDB"
                    value={newDbName}
                    onChange={(e) => setNewDbName(e.target.value)}
                    className="w-full bg-dark-950 border border-white/5 rounded-xl px-3 py-2 text-xs text-white placeholder-dark-600 focus:outline-none focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-dark-400 uppercase block mb-1">Description</label>
                  <input
                    type="text"
                    placeholder="e.g. Tracks book rentals and users"
                    value={newDbDesc}
                    onChange={(e) => setNewDbDesc(e.target.value)}
                    className="w-full bg-dark-950 border border-white/5 rounded-xl px-3 py-2 text-xs text-white placeholder-dark-600 focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              {/* Tables Section */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Tables Structure</h4>
                  <button
                    type="button"
                    onClick={handleAddTable}
                    className="text-xs text-brand-400 hover:text-brand-300 font-bold flex items-center gap-1 bg-brand-500/10 px-2.5 py-1 rounded-lg border border-brand-500/20"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Table
                  </button>
                </div>

                {tablesInput.map((table, tIdx) => (
                  <div key={tIdx} className="bg-dark-950/40 border border-white/5 p-4 rounded-xl space-y-3 relative">
                    <button
                      type="button"
                      onClick={() => handleRemoveTable(tIdx)}
                      className="absolute top-4 right-4 text-xs text-red-400 hover:text-red-300 font-bold"
                    >
                      Delete Table
                    </button>

                    <div className="grid grid-cols-2 gap-3 pr-20">
                      <div>
                        <label className="text-[10px] font-semibold text-dark-400 block mb-0.5">Table Name</label>
                        <input
                          type="text"
                          placeholder="e.g. Books"
                          value={table.name}
                          onChange={(e) => handleTableChange(tIdx, 'name', e.target.value)}
                          className="w-full bg-dark-900 border border-white/5 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-semibold text-dark-400 block mb-0.5">Description</label>
                        <input
                          type="text"
                          placeholder="Tracks items"
                          value={table.description}
                          onChange={(e) => handleTableChange(tIdx, 'description', e.target.value)}
                          className="w-full bg-dark-900 border border-white/5 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Columns under table */}
                    <div className="space-y-1.5 pl-4 border-l border-white/10">
                      <div className="grid grid-cols-12 text-[9px] font-bold text-dark-400 uppercase tracking-wider px-2">
                        <span className="col-span-4">Field Name</span>
                        <span className="col-span-3">Type</span>
                        <span className="col-span-2">Primary Key?</span>
                        <span className="col-span-3">Description</span>
                      </div>
                      
                      {table.columns.map((col, cIdx) => (
                        <div key={cIdx} className="grid grid-cols-12 gap-2 items-center">
                          <input
                            type="text"
                            placeholder="column_name"
                            value={col.name}
                            onChange={(e) => handleColumnChange(tIdx, cIdx, 'name', e.target.value)}
                            className="col-span-4 bg-dark-900 border border-white/5 rounded px-2 py-1 text-xs text-white"
                          />
                          <select
                            value={col.type}
                            onChange={(e) => handleColumnChange(tIdx, cIdx, 'type', e.target.value)}
                            className="col-span-3 bg-dark-900 border border-white/5 rounded px-2 py-1 text-xs text-white"
                          >
                            <option value="INTEGER">INTEGER</option>
                            <option value="VARCHAR(50)">VARCHAR(50)</option>
                            <option value="VARCHAR(100)">VARCHAR(100)</option>
                            <option value="TEXT">TEXT</option>
                            <option value="DECIMAL(10,2)">DECIMAL</option>
                            <option value="DATE">DATE</option>
                          </select>
                          <div className="col-span-2 flex justify-center">
                            <input
                              type="checkbox"
                              checked={col.isPrimaryKey}
                              onChange={(e) => handleColumnChange(tIdx, cIdx, 'isPrimaryKey', e.target.checked)}
                              className="w-3.5 h-3.5 rounded border-white/10 bg-dark-900 accent-brand-500"
                            />
                          </div>
                          <input
                            type="text"
                            placeholder="Brief description"
                            value={col.description}
                            onChange={(e) => handleColumnChange(tIdx, cIdx, 'description', e.target.value)}
                            className="col-span-3 bg-dark-900 border border-white/5 rounded px-2 py-1 text-xs text-white"
                          />
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => handleAddColumn(tIdx)}
                        className="text-[10px] text-brand-400 hover:text-brand-300 font-bold mt-2"
                      >
                        + Add Column
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-white/10 bg-dark-950/60 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-dark-900 border border-white/5 text-dark-300 hover:text-white transition-all"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSubmitSchema}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-brand-600 to-fuchsia-600 text-white shadow-lg transition-all"
              >
                Create Database Schema
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
