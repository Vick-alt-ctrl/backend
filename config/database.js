import { MongoClient, ServerApiVersion } from 'mongodb';
import dotenv from 'dotenv';

dotenv.config();

const DATABASE_URL = process.env.DATABASE_URL || 'mongodb://localhost:27017';
const DB_NAME = process.env.DB_NAME || 'joshua_marketplace';

let db = null;

export const connectDatabase = async () => {
  try {
    const client = new MongoClient(DATABASE_URL, {
      serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
      },
    });

    await client.connect();
    db = client.db(DB_NAME);
    console.log('✓ Database connected successfully');
    return db;
  } catch (error) {
    console.error('✗ Database connection failed:', error.message);
    throw error;
  }
};

export const getDatabase = () => {
  if (!db) {
    throw new Error('Database not initialized. Call connectDatabase first.');
  }
  return db;
};

export const getCollection = (collectionName) => {
  return getDatabase().collection(collectionName);
};
