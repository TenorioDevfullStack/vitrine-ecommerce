// Defaults de ambiente para os testes. Definidos ANTES de qualquer import que
// leia env (ex.: config/env.ts via app), evitando o erro de variavel ausente.
process.env.NODE_ENV = 'test';
process.env.MONGODB_URI ||= 'mongodb://127.0.0.1:27017/test';
process.env.JWT_SECRET ||= 'segredo-de-teste';

import mongoose from 'mongoose';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import { afterAll, afterEach, beforeAll } from 'vitest';

/**
 * Sobe um MongoDB em memoria como REPLICA SET. O replica set e obrigatorio
 * para que as transacoes multi-documento (usadas no checkout) funcionem,
 * espelhando o comportamento do MongoDB Atlas.
 */
let replSet: MongoMemoryReplSet;

beforeAll(async () => {
  replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  await mongoose.connect(replSet.getUri());
});

afterEach(async () => {
  const { collections } = mongoose.connection;
  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({});
  }
});

afterAll(async () => {
  await mongoose.disconnect();
  await replSet.stop();
});
