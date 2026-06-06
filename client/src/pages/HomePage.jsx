import { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import Header from '../components/Header';
import SchemaManager from '../components/SchemaManager';
import QueryInput from '../components/QueryInput';
import SQLViewer from '../components/SQLViewer';
import ResultDisplay from '../components/ResultDisplay';
import Chatbot from '../components/Chatbot';
import HistoryPanel from '../components/HistoryPanel';
import { DatabaseSimulator } from '../utils/dbSimulator';
import { Cpu, Database } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';

// Offline fallback schema copies for immediate operation
const DEFAULT_SCHEMAS = [
  {
    name: 'E-Commerce Store',
    description: 'Online marketplace database showing customers, orders, order items, and products.',
    isPreloaded: true,
    tables: [
      {
        name: 'Customers',
        description: 'Contains registered customers and their account details.',
        columns: [
          { name: 'customer_id', type: 'INTEGER', isPrimaryKey: true, description: 'Unique identifier for the customer.' },
          { name: 'first_name', type: 'VARCHAR(50)', description: 'Customer first name.' },
          { name: 'last_name', type: 'VARCHAR(50)', description: 'Customer last name.' },
          { name: 'email', type: 'VARCHAR(100)', description: 'Unique email address.' },
          { name: 'city', type: 'VARCHAR(50)', description: 'City location.' },
          { name: 'joined_date', type: 'DATE', description: 'Registration date.' }
        ]
      },
      {
        name: 'Orders',
        description: 'Orders placed by customers.',
        columns: [
          { name: 'order_id', type: 'INTEGER', isPrimaryKey: true, description: 'Unique identifier for the order.' },
          { name: 'customer_id', type: 'INTEGER', isForeignKey: true, referencesTable: 'Customers', referencesColumn: 'customer_id', description: 'Reference to customer who placed the order.' },
          { name: 'order_date', type: 'DATE', description: 'Date order was created.' },
          { name: 'total_amount', type: 'DECIMAL(10,2)', description: 'Total checkout price.' },
          { name: 'status', type: 'VARCHAR(20)', description: 'Order status (Pending, Shipped, Delivered, Cancelled).' }
        ]
      },
      {
        name: 'Products',
        description: 'Store product catalog.',
        columns: [
          { name: 'product_id', type: 'INTEGER', isPrimaryKey: true, description: 'Unique identifier for the product.' },
          { name: 'name', type: 'VARCHAR(100)', description: 'Product title.' },
          { name: 'price', type: 'DECIMAL(10,2)', description: 'Unit price.' },
          { name: 'stock_quantity', type: 'INTEGER', description: 'Quantity remaining in warehouse.' },
          { name: 'category', type: 'VARCHAR(50)', description: 'Product category group.' }
        ]
      }
    ],
    sampleData: {
      Customers: [
        { customer_id: 1, first_name: 'Amit', last_name: 'Sharma', email: 'amit@gmail.com', city: 'Delhi', joined_date: '2023-01-15' },
        { customer_id: 2, first_name: 'Priya', last_name: 'Patel', email: 'priya@yahoo.com', city: 'Mumbai', joined_date: '2023-03-22' },
        { customer_id: 3, first_name: 'John', last_name: 'Doe', email: 'j.doe@outlook.com', city: 'New York', joined_date: '2023-05-10' },
        { customer_id: 4, first_name: 'Sarah', last_name: 'Connor', email: 'sarahc@sky.net', city: 'Los Angeles', joined_date: '2023-07-01' }
      ],
      Products: [
        { product_id: 101, name: 'Wireless Mouse', price: 29.99, stock_quantity: 45, category: 'Electronics' },
        { product_id: 102, name: 'Mechanical Keyboard', price: 89.99, stock_quantity: 12, category: 'Electronics' },
        { product_id: 103, name: 'Leather Wallet', price: 45.00, stock_quantity: 5, category: 'Accessories' }
      ],
      Orders: [
        { order_id: 1001, customer_id: 1, order_date: '2024-05-10', total_amount: 149.98, status: 'Delivered' },
        { order_id: 1002, customer_id: 2, order_date: '2024-05-12', total_amount: 19.50, status: 'Shipped' }
      ]
    }
  },
  {
    name: 'Company HR Database',
    description: 'Human resources management tracking employees, departments, and performance reviews.',
    isPreloaded: true,
    tables: [
      {
        name: 'Employees',
        description: 'Employee details and salaries.',
        columns: [
          { name: 'employee_id', type: 'INTEGER', isPrimaryKey: true, description: 'Unique identifier for the employee.' },
          { name: 'first_name', type: 'VARCHAR(50)', description: 'Employee first name.' },
          { name: 'last_name', type: 'VARCHAR(50)', description: 'Employee last name.' },
          { name: 'email', type: 'VARCHAR(100)', description: 'Unique email address.' },
          { name: 'department', type: 'VARCHAR(50)', description: 'Department assignment.' },
          { name: 'salary', type: 'DECIMAL(12,2)', description: 'Annual base salary.' },
          { name: 'hire_date', type: 'DATE', description: 'Date joined the company.' }
        ]
      }
    ],
    sampleData: {
      Employees: [
        { employee_id: 10, first_name: 'Vikram', last_name: 'Mehta', email: 'vikram@company.com', department: 'Engineering', salary: 95000.00, hire_date: '2021-06-15' },
        { employee_id: 11, first_name: 'Anjali', last_name: 'Desai', email: 'anjali@company.com', department: 'Engineering', salary: 110000.00, hire_date: '2020-03-10' },
        { employee_id: 12, first_name: 'Karan', last_name: 'Johar', email: 'karan@company.com', department: 'HR', salary: 65000.00, hire_date: '2022-09-01' }
      ]
    }
  },
  {
    name: 'University Library',
    description: 'Academic library system tracking books, members, authors, and borrowing transactions.',
    isPreloaded: true,
    tables: [
      {
        name: 'Books',
        description: 'Catalog of all books and academic texts in the library.',
        columns: [
          { name: 'book_id', type: 'INTEGER', isPrimaryKey: true, description: 'Unique identifier for the book.' },
          { name: 'title', type: 'VARCHAR(200)', description: 'Full title of the book.' },
          { name: 'author_id', type: 'INTEGER', isForeignKey: true, referencesTable: 'Authors', referencesColumn: 'author_id', description: 'Reference to the author.' },
          { name: 'isbn', type: 'VARCHAR(20)', description: 'International Standard Book Number.' },
          { name: 'genre', type: 'VARCHAR(50)', description: 'Book genre (Science, Fiction, History, etc.)' },
          { name: 'available_copies', type: 'INTEGER', description: 'Currently available copies for borrowing.' },
          { name: 'published_year', type: 'INTEGER', description: 'Year of publication.' }
        ]
      },
      {
        name: 'Authors',
        description: 'Authors and editorial contributors.',
        columns: [
          { name: 'author_id', type: 'INTEGER', isPrimaryKey: true, description: 'Unique author ID.' },
          { name: 'name', type: 'VARCHAR(100)', description: 'Full name of the author.' },
          { name: 'nationality', type: 'VARCHAR(50)', description: 'Country of origin.' }
        ]
      },
      {
        name: 'Members',
        description: 'Registered library members.',
        columns: [
          { name: 'member_id', type: 'INTEGER', isPrimaryKey: true, description: 'Unique member ID.' },
          { name: 'name', type: 'VARCHAR(100)', description: 'Full name of the member.' },
          { name: 'email', type: 'VARCHAR(100)', description: 'Email address.' },
          { name: 'department', type: 'VARCHAR(100)', description: 'University department enrolled in.' },
          { name: 'membership_date', type: 'DATE', description: 'Date membership was created.' }
        ]
      },
      {
        name: 'BorrowingRecords',
        description: 'Tracks which members borrowed which books.',
        columns: [
          { name: 'record_id', type: 'INTEGER', isPrimaryKey: true, description: 'Unique borrow record ID.' },
          { name: 'member_id', type: 'INTEGER', isForeignKey: true, referencesTable: 'Members', referencesColumn: 'member_id', description: 'Member who borrowed the book.' },
          { name: 'book_id', type: 'INTEGER', isForeignKey: true, referencesTable: 'Books', referencesColumn: 'book_id', description: 'Book that was borrowed.' },
          { name: 'borrow_date', type: 'DATE', description: 'Date the book was borrowed.' },
          { name: 'return_date', type: 'DATE', description: 'Date the book was returned (NULL if not yet returned).' },
          { name: 'status', type: 'VARCHAR(20)', description: 'Status: Borrowed, Returned, Overdue.' }
        ]
      }
    ],
    sampleData: {
      Authors: [
        { author_id: 1, name: 'Rabindranath Tagore', nationality: 'Indian' },
        { author_id: 2, name: 'George Orwell', nationality: 'British' },
        { author_id: 3, name: 'Yuval Noah Harari', nationality: 'Israeli' }
      ],
      Books: [
        { book_id: 201, title: 'Gitanjali', author_id: 1, isbn: '978-0-333-33332-1', genre: 'Poetry', available_copies: 3, published_year: 1910 },
        { book_id: 202, title: 'Nineteen Eighty-Four', author_id: 2, isbn: '978-0-452-28423-4', genre: 'Fiction', available_copies: 1, published_year: 1949 },
        { book_id: 203, title: 'Sapiens', author_id: 3, isbn: '978-0-062-31609-7', genre: 'History', available_copies: 5, published_year: 2011 },
        { book_id: 204, title: 'Homo Deus', author_id: 3, isbn: '978-1-910-70187-7', genre: 'History', available_copies: 2, published_year: 2015 }
      ],
      Members: [
        { member_id: 301, name: 'Arjun Nair', email: 'arjun@university.edu', department: 'Computer Science', membership_date: '2023-08-01' },
        { member_id: 302, name: 'Priya Ramesh', email: 'priya.r@university.edu', department: 'History', membership_date: '2023-08-15' },
        { member_id: 303, name: 'Sam Johnson', email: 'sam.j@university.edu', department: 'Literature', membership_date: '2023-09-01' }
      ],
      BorrowingRecords: [
        { record_id: 401, member_id: 301, book_id: 203, borrow_date: '2024-04-10', return_date: '2024-04-25', status: 'Returned' },
        { record_id: 402, member_id: 302, book_id: 201, borrow_date: '2024-05-01', return_date: null, status: 'Borrowed' },
        { record_id: 403, member_id: 303, book_id: 202, borrow_date: '2024-04-20', return_date: null, status: 'Overdue' }
      ]
    }
  }
];

// Initialize Database simulator
let dbSimulator = new DatabaseSimulator(DEFAULT_SCHEMAS);

export default function HomePage() {
  const [schemas, setSchemas] = useState(DEFAULT_SCHEMAS);
  const [activeSchema, setActiveSchema] = useState(DEFAULT_SCHEMAS[0]);
  const [sqlData, setSqlData] = useState(null);
  const [consoleResult, setConsoleResult] = useState(null);
  
  const [settings, setSettings] = useState(() => ({
    apiKey: localStorage.getItem('querybridge_api_key') || '',
    provider: localStorage.getItem('querybridge_api_provider') || 'gemini'
  }));
  const [isLoading, setIsLoading] = useState(false);
  const [isConsoleLoading, setIsConsoleLoading] = useState(false);
  const [serverOnline, setServerOnline] = useState(false);
  const [queryHistory, setQueryHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  const fetchHistory = useCallback(async () => {
    try {
      const res = await api.get('/api/queries/history');
      if (res.data) {
        setQueryHistory(res.data);
      }
    } catch {
      // No history in offline mode
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const res = await api.get('/api/schemas');
        if (cancelled) return;
        if (res.data?.length > 0) {
          setSchemas(res.data);
          setActiveSchema(res.data[0]);
          dbSimulator = new DatabaseSimulator(res.data);
          setServerOnline(true);
        }
      } catch (error) {
        if (!cancelled) {
          console.warn('Backend server offline. Running Query Bridge in local standalone simulation mode.', error.message);
          setServerOnline(false);
        }
      }

      try {
        const res = await api.get('/api/queries/history');
        if (!cancelled && res.data) {
          setQueryHistory(res.data);
        }
      } catch {
        // No history in offline mode
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleSchemaChange = (schemaName) => {
    const found = schemas.find(s => s.name === schemaName);
    if (found) {
      setActiveSchema(found);
      dbSimulator.setActiveSchema(schemaName);
      // Clear outputs on schema switch
      setSqlData(null);
      setConsoleResult(null);
    }
  };

  const handleSettingsChange = (newSettings) => {
    setSettings(newSettings);
    localStorage.setItem('querybridge_api_key', newSettings.apiKey);
    localStorage.setItem('querybridge_api_provider', newSettings.provider);
  };

  const handleTranslate = async (queryText, language) => {
    setIsLoading(true);
    setSqlData(null);
    setConsoleResult(null);

    try {
      const res = await api.post('/api/queries/convert', {
        query: queryText,
        schema: activeSchema,
        language,
        apiKey: settings.apiKey,
        apiProvider: settings.provider
      });

      if (res.data) {
        setSqlData({
          sql: res.data.sql,
          explanation: res.data.explanation,
          optimization: res.data.optimization,
          historyId: res.data.historyId
        });
      }
    } catch (error) {
      console.warn('Backend convert API failed, using standalone local mock agent response.', error.message);

      // Fallback: Generate mock SQL via client-side logic
      await new Promise((resolve) => setTimeout(resolve, 700));
      const q = queryText.toLowerCase();
      let sql = "SELECT * FROM Users WHERE active = 1 LIMIT 50;";
      let explanation = `[Offline Mode] Translated query: "${queryText}". Selects standard records.`;

      if (activeSchema.name.includes('E-Commerce')) {
        if (q.includes('customer') || q.includes('user')) {
          sql = "SELECT customer_id, first_name, last_name, email FROM Customers ORDER BY last_name ASC;";
          explanation = "This query selects customer metadata (ID, name, and email) from the Customers table and sorts them alphabetically by last name.";
        } else if (q.includes('product') || q.includes('item')) {
          sql = "SELECT product_id, name, price, stock_quantity FROM Products WHERE stock_quantity < 10 ORDER BY stock_quantity ASC;";
          explanation = "This query selects all products with stock quantities below 10 and sorts them from lowest to highest stock levels.";
        } else if (q.includes('order') || q.includes('purchase')) {
          sql = "SELECT o.order_id, c.first_name, o.order_date, o.total_amount FROM Orders o JOIN Customers c ON o.customer_id = c.customer_id ORDER BY o.order_date DESC;";
          explanation = "This query joins the Orders table with the Customers table based on customer_id, selecting order IDs, customer names, and dates, sorted with the newest first.";
        }
      } else if (activeSchema.name.includes('HR')) {
        sql = "SELECT employee_id, first_name, last_name, department, salary FROM Employees WHERE salary > 80000 ORDER BY salary DESC;";
        explanation = "This query lists employee names, department, and salary for everyone earning over $80,000, sorted with the highest salary first.";
      } else if (activeSchema.name.includes('Library')) {
        if (q.includes('overdue') || q.includes('borrow')) {
          sql = "SELECT m.name, b.title, br.borrow_date, br.status FROM BorrowingRecords br JOIN Members m ON br.member_id = m.member_id JOIN Books b ON br.book_id = b.book_id WHERE br.status = 'Overdue';";
          explanation = "This query joins borrowing records with members and books to list overdue items.";
        } else if (q.includes('author') || q.includes('book')) {
          sql = "SELECT b.title, a.name AS author_name, b.genre, b.available_copies FROM Books b JOIN Authors a ON b.author_id = a.author_id ORDER BY b.title ASC;";
          explanation = "This query lists all books with their author names and availability status.";
        }
      }

      setSqlData({
        sql,
        explanation,
        optimization: "1. Create an index on key search columns to optimize scans.\n2. Limit result row counts to optimize query runtimes.",
        historyId: null
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleHistoryReload = (historyItem) => {
    setSqlData({
      sql: historyItem.generatedSQL,
      explanation: historyItem.explanation,
      optimization: historyItem.optimizationTips,
      historyId: historyItem._id
    });
    setShowHistory(false);
    // Switch to the schema used in that history item
    const schemaFound = schemas.find(s => s.name === historyItem.schemaName);
    if (schemaFound) {
      setActiveSchema(schemaFound);
      dbSimulator.setActiveSchema(schemaFound.name);
    }
  };

  const handleExecuteSQL = (sqlString) => {
    setIsConsoleLoading(true);
    
    setTimeout(async () => {
      const execOut = dbSimulator.executeQuery(sqlString);
      setConsoleResult(execOut);
      setIsConsoleLoading(false);

      // Post runtime statistics feedback to backend
      if (sqlData?.historyId && serverOnline) {
        try {
          await api.post('/api/queries/feedback', {
            historyId: sqlData.historyId,
            success: execOut.success,
            executionTime: execOut.executionTimeMs
          });
          // Refresh history after successful execution
          fetchHistory();
        } catch (e) {
          console.warn('Failed to post feedback stats to server:', e.message);
        }
      }
    }, 400);
  };

  const handleAddSchema = async (newSchema) => {
    try {
      const res = await api.post('/api/schemas', newSchema);
      if (res.data) {
        const updated = [...schemas, res.data];
        setSchemas(updated);
        setActiveSchema(res.data);
        dbSimulator = new DatabaseSimulator(updated);
        dbSimulator.setActiveSchema(res.data.name);
        alert(`Schema "${res.data.name}" added successfully!`);
      }
    } catch {
      // Local fallback
      const localSchema = {
        ...newSchema,
        sampleData: {} // Empty sample dataset for custom creations
      };
      const updated = [...schemas, localSchema];
      setSchemas(updated);
      setActiveSchema(localSchema);
      dbSimulator = new DatabaseSimulator(updated);
      dbSimulator.setActiveSchema(localSchema.name);
      alert(`Schema "${localSchema.name}" added locally (Offline).`);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Navigation Header */}
      <Header 
        schemas={schemas} 
        activeSchema={activeSchema} 
        onSchemaChange={handleSchemaChange} 
        settings={settings}
        onSettingsChange={handleSettingsChange}
        historyCount={queryHistory.length}
        onToggleHistory={() => setShowHistory(prev => !prev)}
        showHistory={showHistory}
      />

      {/* Main Workspace layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Side: Database table explorer OR History Panel */}
        <section className="lg:col-span-3 h-[750px] lg:sticky lg:top-24">
          <AnimatePresence mode="wait">
            {showHistory ? (
              <HistoryPanel
                key="history"
                history={queryHistory}
                onReload={handleHistoryReload}
                onClose={() => setShowHistory(false)}
              />
            ) : (
              <SchemaManager 
                key="schema"
                activeSchema={activeSchema} 
                onAddSchema={handleAddSchema} 
              />
            )}
          </AnimatePresence>
        </section>

        {/* Right Side: Translation work area */}
        <section className="lg:col-span-9 space-y-6">
          {/* Query Input Section */}
          <QueryInput 
            activeSchema={activeSchema} 
            onSubmit={handleTranslate} 
            isLoading={isLoading} 
          />

          {/* Outputs section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* SQL Terminal */}
            <div className="h-[430px]">
              <SQLViewer 
                sqlData={sqlData} 
                onRun={handleExecuteSQL} 
                isRunning={isConsoleLoading} 
              />
            </div>

            {/* Results Grid */}
            <div className="h-[430px]">
              <ResultDisplay 
                result={consoleResult}
                isLoading={isConsoleLoading}
              />
            </div>
          </div>
        </section>
      </main>

      {/* Persistent Footer and status bar */}
      <footer className="border-t border-white/5 py-4 bg-dark-950/40 text-center text-xs text-dark-500 flex items-center justify-center gap-6 select-none mt-12">
        <span className="flex items-center gap-1.5 font-bold">
          <Cpu className="w-3.5 h-3.5 text-brand-400" />
          Query Bridge Engine: 
          <span className={serverOnline ? "text-emerald-400 font-semibold" : "text-amber-400 font-semibold"}>
            {serverOnline ? 'Connected' : 'Standalone Demo Mode'}
          </span>
        </span>
        <span className="text-dark-600">|</span>
        <span className="flex items-center gap-1.5 font-bold">
          <Database className="w-3.5 h-3.5 text-brand-400" />
          Active Schema: <strong className="text-white font-bold">{activeSchema?.name}</strong>
        </span>
      </footer>

      {/* Floating Chat Assistant Widget */}
      <Chatbot 
        activeSchema={activeSchema} 
        settings={settings} 
      />
    </div>
  );
}
