import mongoose from 'mongoose';
import { connectDatabase, disconnectDatabase } from '../config/db';

/**
 * Testa a conexao com o MongoDB e imprime um diagnostico amigavel.
 * Use: npm run db:ping
 */
async function ping() {
  if (!process.env.MONGODB_URI) {
    console.error('\n❌ MONGODB_URI nao definida no backend/.env.');
    console.error('   Cole a connection string do Atlas (passo 4) e tente de novo.\n');
    process.exit(1);
  }

  console.log('⏳ Conectando ao MongoDB...');
  try {
    await connectDatabase();

    // Confirma que o banco responde e que e um replica set (necessario p/ transacoes).
    const admin = mongoose.connection.db!.admin();
    const status = await admin.command({ hello: 1 });
    const ehReplicaSet = Boolean(status.setName);

    const colecoes = await mongoose.connection.db!.listCollections().toArray();

    console.log('\n✅ Conexao OK!');
    console.log(`   Banco:        ${mongoose.connection.name}`);
    console.log(`   Replica set:  ${ehReplicaSet ? `sim (${status.setName}) — transacoes habilitadas` : 'NAO — transacoes do checkout vao falhar!'}`);
    console.log(`   Colecoes:     ${colecoes.length ? colecoes.map((c) => c.name).join(', ') : '(vazio — rode "npm run seed")'}\n`);

    await disconnectDatabase();
    process.exit(0);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('\n❌ Falha ao conectar:\n  ', msg, '\n');

    if (/authentication failed/i.test(msg)) {
      console.error('💡 Usuario ou senha incorretos. Verifique no Atlas (Database Access) e a senha na URI.');
      console.error('   Se a senha tem caracteres especiais (@ : / ? #), faca o URL-encode (ex.: @ -> %40).');
    } else if (/ENOTFOUND|querySrv|getaddrinfo/i.test(msg)) {
      console.error('💡 Host nao encontrado. Confira se copiou a URI completa (mongodb+srv://...).');
    } else if (/timed out|ETIMEDOUT|connection.*closed/i.test(msg)) {
      console.error('💡 Provavelmente o seu IP nao esta liberado. No Atlas: Network Access -> Add IP -> Allow from anywhere (0.0.0.0/0).');
    }
    console.error('');
    process.exit(1);
  }
}

ping();
