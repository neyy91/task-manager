import { db } from "./index";
import { sql } from "drizzle-orm";

async function runMigrations() {
  try {
    console.log(' Running database migrations...');
    
    // Проверяем существование таблицы
    const result = await db.execute(sql`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'tasks'
      );
    `);
    
    const tableExists = result.rows[0]?.exists;
    
    if (!tableExists) {
      console.log('Creating tasks table...');
      await db.execute(sql`
        CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
        
        CREATE TABLE tasks (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          title TEXT NOT NULL,
          description TEXT,
          due_date TIMESTAMP WITH TIME ZONE,
          status TEXT NOT NULL DEFAULT 'pending',
          created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
        );
        
        CREATE INDEX idx_tasks_status ON tasks(status);
        CREATE INDEX idx_tasks_created_at ON tasks(created_at DESC);
      `);
      console.log(' Tasks table created successfully');
    } else {
      console.log(' Tasks table already exists');
    }
    
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

runMigrations();