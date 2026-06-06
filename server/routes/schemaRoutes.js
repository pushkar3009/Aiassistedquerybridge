import express from 'express';
import SchemaProfile from '../models/Schema.js';

const router = express.Router();

// Preloaded schemas definitions with tables, fields, and mock data for SQLite load
const PRELOADED_SCHEMAS = [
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
      },
      {
        name: 'OrderItems',
        description: 'Line items within each order.',
        columns: [
          { name: 'item_id', type: 'INTEGER', isPrimaryKey: true, description: 'Unique line item ID.' },
          { name: 'order_id', type: 'INTEGER', isForeignKey: true, referencesTable: 'Orders', referencesColumn: 'order_id', description: 'Reference to parent order.' },
          { name: 'product_id', type: 'INTEGER', isForeignKey: true, referencesTable: 'Products', referencesColumn: 'product_id', description: 'Reference to purchased product.' },
          { name: 'quantity', type: 'INTEGER', description: 'Number of units ordered.' },
          { name: 'unit_price', type: 'DECIMAL(10,2)', description: 'Price paid per unit.' }
        ]
      }
    ],
    sampleData: {
      Customers: [
        { customer_id: 1, first_name: 'Amit', last_name: 'Sharma', email: 'amit@gmail.com', city: 'Delhi', joined_date: '2023-01-15' },
        { customer_id: 2, first_name: 'Priya', last_name: 'Patel', email: 'priya@yahoo.com', city: 'Mumbai', joined_date: '2023-03-22' },
        { customer_id: 3, first_name: 'John', last_name: 'Doe', email: 'j.doe@outlook.com', city: 'New York', joined_date: '2023-05-10' },
        { customer_id: 4, first_name: 'Sarah', last_name: 'Connor', email: 'sarahc@sky.net', city: 'Los Angeles', joined_date: '2023-07-01' },
        { customer_id: 5, first_name: 'Raj', last_name: 'Singh', email: 'raj.singh@gmail.com', city: 'Delhi', joined_date: '2023-08-14' }
      ],
      Products: [
        { product_id: 101, name: 'Wireless Mouse', price: 29.99, stock_quantity: 45, category: 'Electronics' },
        { product_id: 102, name: 'Mechanical Keyboard', price: 89.99, stock_quantity: 12, category: 'Electronics' },
        { product_id: 103, name: 'Leather Wallet', price: 45.00, stock_quantity: 5, category: 'Accessories' },
        { product_id: 104, name: 'Noise-Cancelling Headphones', price: 199.99, stock_quantity: 8, category: 'Electronics' },
        { product_id: 105, name: 'Stainless Water Bottle', price: 19.50, stock_quantity: 110, category: 'Home & Kitchen' }
      ],
      Orders: [
        { order_id: 1001, customer_id: 1, order_date: '2024-05-10', total_amount: 149.98, status: 'Delivered' },
        { order_id: 1002, customer_id: 2, order_date: '2024-05-12', total_amount: 19.50, status: 'Shipped' },
        { order_id: 1003, customer_id: 3, order_date: '2024-05-14', total_amount: 199.99, status: 'Pending' },
        { order_id: 1004, customer_id: 1, order_date: '2024-05-15', total_amount: 45.00, status: 'Delivered' }
      ],
      OrderItems: [
        { item_id: 1, order_id: 1001, product_id: 101, quantity: 2, unit_price: 29.99 },
        { item_id: 2, order_id: 1001, product_id: 102, quantity: 1, unit_price: 89.99 },
        { item_id: 3, order_id: 1002, product_id: 105, quantity: 1, unit_price: 19.50 },
        { item_id: 4, order_id: 1003, product_id: 104, quantity: 1, unit_price: 199.99 },
        { item_id: 5, order_id: 1004, product_id: 103, quantity: 1, unit_price: 45.00 }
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
          { name: 'hire_date', type: 'DATE', description: 'Date joined the company.' },
          { name: 'status', type: 'VARCHAR(20)', description: 'Employment status (Active, On Leave, Terminated).' }
        ]
      },
      {
        name: 'Departments',
        description: 'Organizational departments.',
        columns: [
          { name: 'department_id', type: 'INTEGER', isPrimaryKey: true, description: 'Unique department ID.' },
          { name: 'name', type: 'VARCHAR(50)', description: 'Department title.' },
          { name: 'manager_id', type: 'INTEGER', description: 'Employee ID of the department manager.' },
          { name: 'location', type: 'VARCHAR(100)', description: 'Office location floor/city.' }
        ]
      },
      {
        name: 'PerformanceReviews',
        description: 'Annual employee review evaluations.',
        columns: [
          { name: 'review_id', type: 'INTEGER', isPrimaryKey: true, description: 'Unique review record ID.' },
          { name: 'employee_id', type: 'INTEGER', isForeignKey: true, referencesTable: 'Employees', referencesColumn: 'employee_id', description: 'Reference to employee reviewed.' },
          { name: 'review_date', type: 'DATE', description: 'Date rating was submitted.' },
          { name: 'rating', type: 'INTEGER', description: 'Performance rating score (1 to 5).' },
          { name: 'notes', type: 'TEXT', description: 'Reviewer text notes.' }
        ]
      }
    ],
    sampleData: {
      Employees: [
        { employee_id: 10, first_name: 'Vikram', last_name: 'Mehta', email: 'vikram@company.com', department: 'Engineering', salary: 95000.00, hire_date: '2021-06-15', status: 'Active' },
        { employee_id: 11, first_name: 'Anjali', last_name: 'Desai', email: 'anjali@company.com', department: 'Engineering', salary: 110000.00, hire_date: '2020-03-10', status: 'Active' },
        { employee_id: 12, first_name: 'Karan', last_name: 'Johar', email: 'karan@company.com', department: 'HR', salary: 65000.00, hire_date: '2022-09-01', status: 'Active' },
        { employee_id: 13, first_name: 'Sneha', last_name: 'Reddy', email: 'sneha@company.com', department: 'Marketing', salary: 78000.00, hire_date: '2023-01-20', status: 'Active' },
        { employee_id: 14, first_name: 'David', last_name: 'Miller', email: 'david@company.com', department: 'Engineering', salary: 125000.00, hire_date: '2019-11-05', status: 'On Leave' }
      ],
      Departments: [
        { department_id: 1, name: 'Engineering', manager_id: 14, location: 'Building A, Floor 3' },
        { department_id: 2, name: 'HR', manager_id: 12, location: 'Building B, Floor 1' },
        { department_id: 3, name: 'Marketing', manager_id: 13, location: 'Building A, Floor 1' }
      ],
      PerformanceReviews: [
        { review_id: 501, employee_id: 10, review_date: '2023-12-10', rating: 4, notes: 'Consistently meets project deadlines, very reliable developer.' },
        { review_id: 502, employee_id: 11, review_date: '2023-12-12', rating: 5, notes: 'Outstanding performance leading core infrastructure migrations.' },
        { review_id: 503, employee_id: 12, review_date: '2023-12-15', rating: 3, notes: 'Solid recruiter, needs improvement in updating employee database logs.' }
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
          { name: 'genre', type: 'VARCHAR(50)', description: 'Book genre.' },
          { name: 'available_copies', type: 'INTEGER', description: 'Currently available copies.' },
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
          { name: 'name', type: 'VARCHAR(100)', description: 'Full name.' },
          { name: 'email', type: 'VARCHAR(100)', description: 'Email address.' },
          { name: 'department', type: 'VARCHAR(100)', description: 'University department.' },
          { name: 'membership_date', type: 'DATE', description: 'Date membership was created.' }
        ]
      },
      {
        name: 'BorrowingRecords',
        description: 'Tracks which members borrowed which books.',
        columns: [
          { name: 'record_id', type: 'INTEGER', isPrimaryKey: true, description: 'Unique record ID.' },
          { name: 'member_id', type: 'INTEGER', isForeignKey: true, referencesTable: 'Members', referencesColumn: 'member_id', description: 'Member who borrowed the book.' },
          { name: 'book_id', type: 'INTEGER', isForeignKey: true, referencesTable: 'Books', referencesColumn: 'book_id', description: 'Book that was borrowed.' },
          { name: 'borrow_date', type: 'DATE', description: 'Date the book was borrowed.' },
          { name: 'return_date', type: 'DATE', description: 'Return date (NULL if not returned).' },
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
        { book_id: 203, title: 'Sapiens', author_id: 3, isbn: '978-0-062-31609-7', genre: 'History', available_copies: 5, published_year: 2011 }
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

// Get all schema profiles
router.get('/', async (req, res) => {
  try {
    let customSchemas = [];
    try {
      customSchemas = await SchemaProfile.find();
    } catch (e) {
      console.warn('Mongoose not available for fetch; returning default schemas.');
    }
    
    // Combine preloaded and custom
    res.json([...PRELOADED_SCHEMAS, ...customSchemas]);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving schemas', error: error.message });
  }
});

// Create custom schema profile
router.post('/', async (req, res) => {
  const { name, description, tables } = req.body;
  if (!name || !tables) {
    return res.status(400).json({ message: 'Name and tables are required' });
  }

  try {
    const newSchema = new SchemaProfile({
      name,
      description,
      tables,
      isPreloaded: false
    });

    await newSchema.save();
    res.status(201).json(newSchema);
  } catch (error) {
    res.status(500).json({ message: 'Error creating schema', error: error.message });
  }
});

export default router;
