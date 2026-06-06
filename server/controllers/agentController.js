import { GoogleGenerativeAI } from '@google/generative-ai';
import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

// Helper to get active API keys and providers
const getAPIClient = (customKey, customProvider) => {
  const provider = customProvider || process.env.API_PROVIDER || 'gemini';
  const key = customKey || (provider === 'openai' ? process.env.OPENAI_API_KEY : process.env.GEMINI_API_KEY);

  if (!key) {
    return { client: null, provider: 'mock', error: 'No API key provided. Operating in Demo/Mock Mode.' };
  }

  return { client: key, provider, key };
};

// Generate SQL from Native Query
export const generateSQL = async (schema, query, language = 'English', customKey = null, customProvider = null) => {
  const { provider, key } = getAPIClient(customKey, customProvider);

  const schemaString = JSON.stringify(schema.tables, null, 2);

  const systemPrompt = `You are a Senior Database Engineer and AI Agent specializing in translation.
Your task is to convert a natural language query written in "${language}" into a valid, syntactically correct SQLite SQL query based strictly on the schema profile provided.

DATABASE SCHEMA:
${schemaString}

INSTRUCTIONS:
1. ONLY return a valid SQLite SQL query that conforms to the schema.
2. Do not use markdown backticks (like \`\`\`sql) in your final response. Return ONLY raw text.
3. Be careful with table joins and foreign keys as defined in the schema.
4. Ensure string matches are case-insensitive or exact depending on context (e.g. use LIKE for search).
5. If the request cannot be translated to SQL based on the schema, return a comment starting with "-- ERROR: " explaining why.
6. Translate all filters, names, and entities correctly from ${language} to the column values.`;

  const userPrompt = `Translate this native query into SQLite SQL: "${query}"`;

  if (provider === 'mock') {
    return getMockSQL(schema.name, query);
  }

  try {
    if (provider === 'gemini') {
      const genAI = new GoogleGenerativeAI(key);
      const model = genAI.getGenerativeModel({ 
        model: 'gemini-1.5-flash',
        generationConfig: { temperature: 0.1 }
      });
      const result = await model.generateContent([systemPrompt, userPrompt]);
      return result.response.text().trim();
    } else if (provider === 'openai') {
      const openai = new OpenAI({ apiKey: key });
      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        temperature: 0.1,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ]
      });
      return response.choices[0].message.content.trim();
    }
  } catch (error) {
    console.error('LLM SQL Generation Error:', error);
    return `-- ERROR: AI Agent failed to generate SQL: ${error.message}. Using fallback.`;
  }
};

// Explain and Optimize SQL
export const explainAndOptimizeSQL = async (schema, sql, query, language = 'English', customKey = null, customProvider = null) => {
  const { provider, key } = getAPIClient(customKey, customProvider);
  const schemaString = JSON.stringify(schema.tables, null, 2);

  const systemPrompt = `You are an expert SQL DBA and Teacher.
You will be given a database schema, a user's original query in "${language}", and the generated SQL query.
Provide a response in JSON format. The JSON must contain exactly two fields:
1. "explanation": A detailed, easy-to-understand breakdown of the SQL query written in "${language}". Explain what tables are queried, what conditions are checked, and how the results are sorted/grouped.
2. "optimization": 2-3 short, actionable suggestions for index creations or optimization strategies specific to this query to speed up execution.

Example format:
{
  "explanation": "This query joins the Customers table with the Orders table...",
  "optimization": "1. Create an index on Orders(customer_id) to speed up the JOIN operation.\\n2. Use a covered index on..."
}

Do not return markdown block tags around the JSON. Return only the raw JSON.

DATABASE SCHEMA:
${schemaString}

ORIGINAL USER QUERY (${language}):
"${query}"

GENERATED SQL:
"${sql}"`;

  if (provider === 'mock') {
    return {
      explanation: `[Demo Mode] This SQL query fetches relevant rows by applying standard SQL rules to match your request: "${query}".`,
      optimization: "1. Add index on primary keys (e.g. ID columns).\n2. Filter columns early in WHERE statements rather than late."
    };
  }

  try {
    let jsonText = '';
    if (provider === 'gemini') {
      const genAI = new GoogleGenerativeAI(key);
      const model = genAI.getGenerativeModel({ 
        model: 'gemini-1.5-flash',
        generationConfig: { responseMimeType: 'application/json' }
      });
      const result = await model.generateContent(systemPrompt);
      jsonText = result.response.text().trim();
    } else if (provider === 'openai') {
      const openai = new OpenAI({ apiKey: key });
      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemPrompt }
        ]
      });
      jsonText = response.choices[0].message.content.trim();
    }

    return JSON.parse(jsonText);
  } catch (error) {
    console.error('LLM Explanation Error:', error);
    return {
      explanation: `This SQL query runs against the active schema to fulfill: "${query}". (AI explanation error: ${error.message})`,
      optimization: "Ensure columns used in JOIN and WHERE operations are indexed."
    };
  }
};

// Chatbot Assistant
export const chatWithAgent = async (history, message, schema = null, customKey = null, customProvider = null) => {
  const { provider, key } = getAPIClient(customKey, customProvider);
  
  let schemaContext = '';
  if (schema) {
    schemaContext = `The active database schema is: ${JSON.stringify(schema.tables, null, 2)}\n\n`;
  }

  const systemPrompt = `You are "Query Bridge Assistant", an AI SQL coach and expert database consultant.
Your job is to assist users in learning SQL, writing query schema blueprints, explaining SQL operations (like GROUP BY, HAVING, LEFT JOIN vs INNER JOIN), and troubleshooting SQL errors.

${schemaContext}
Provide clear, interactive, and beautifully structured responses. Use markdown tables, code snippets, or bullet points to explain concepts. Keep your tone encouraging and educational.`;

  if (provider === 'mock') {
    return `[Demo Mode] Hello! I am in Demo Mode because no API key is configured. I can help explain SQL concepts:
- **SELECT**: Used to select data from a database.
- **WHERE**: Used to filter records.
- **JOIN**: Used to combine rows from two or more tables based on a related column.

Please configure a Gemini or OpenAI API Key in the Settings to start a live conversation!`;
  }

  try {
    const formattedMessages = [
      { role: 'system', content: systemPrompt },
      ...history.map(msg => ({ role: msg.role === 'assistant' ? 'assistant' : 'user', content: msg.content })),
      { role: 'user', content: message }
    ];

    if (provider === 'gemini') {
      const genAI = new GoogleGenerativeAI(key);
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      
      // Convert standard chat history for Gemini
      const chat = model.startChat({
        history: history.map(msg => ({
          role: msg.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: msg.content }]
        })),
        systemInstruction: systemPrompt
      });

      const result = await chat.sendMessage(message);
      return result.response.text().trim();
    } else if (provider === 'openai') {
      const openai = new OpenAI({ apiKey: key });
      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: formattedMessages
      });
      return response.choices[0].message.content.trim();
    }
  } catch (error) {
    console.error('LLM Chat Error:', error);
    return `Query Bridge Assistant encountered an error: ${error.message}`;
  }
};

// Fallback Mock SQL Generator for demo
const getMockSQL = (schemaName, query) => {
  const q = query.toLowerCase();
  
  if (schemaName.toLowerCase().includes('ecommerce') || schemaName.toLowerCase().includes('store')) {
    if (q.includes('all customer') || q.includes('customer list') || q.includes('customers')) {
      return "SELECT customer_id, first_name, last_name, email FROM Customers ORDER BY last_name ASC;";
    }
    if (q.includes('order') || q.includes('recent purchases')) {
      return "SELECT o.order_id, c.first_name, o.order_date, o.total_amount \nFROM Orders o \nJOIN Customers c ON o.customer_id = c.customer_id \nORDER BY o.order_date DESC \nLIMIT 10;";
    }
    if (q.includes('revenue') || q.includes('sales') || q.includes('total earned')) {
      return "SELECT SUM(total_amount) AS total_revenue \nFROM Orders \nWHERE order_date >= DATE('now', '-30 days');";
    }
    return "SELECT * FROM Products WHERE stock_quantity < 10 ORDER BY stock_quantity ASC;";
  }

  if (schemaName.toLowerCase().includes('hr') || schemaName.toLowerCase().includes('employee')) {
    if (q.includes('employee') || q.includes('staff') || q.includes('all workers')) {
      return "SELECT employee_id, first_name, last_name, department, salary FROM Employees WHERE status = 'Active' ORDER BY salary DESC;";
    }
    if (q.includes('department') || q.includes('how many')) {
      return "SELECT department, COUNT(*) AS employee_count, AVG(salary) AS average_salary \nFROM Employees \nGROUP BY department \nHAVING employee_count > 1;";
    }
    return "SELECT * FROM Employees WHERE hire_date > '2023-01-01' ORDER BY hire_date DESC;";
  }

  // Generic fallback query
  return "SELECT * FROM Users WHERE active = 1 LIMIT 50;";
};
