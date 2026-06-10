import mongoose from 'mongoose';
import { env } from './env';

/**
 * Conecta ao MongoDB Atlas usando a URI vinda das variaveis de ambiente.
 * A conexao e reutilizada por toda a aplicacao (pool de conexoes do driver).
 */
export async function connectDatabase(uri: string = env.mongoUri): Promise<typeof mongoose> {
  mongoose.set('strictQuery', true);
  const conn = await mongoose.connect(uri);
  console.log(`[db] Conectado ao MongoDB: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
}
