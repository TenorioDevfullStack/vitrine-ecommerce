import bcrypt from 'bcryptjs';
import { connectDatabase, disconnectDatabase } from '../config/db';
import { Carrinho } from '../models/Carrinho';
import { Pedido } from '../models/Pedido';
import { Produto } from '../models/Produto';
import { Usuario } from '../models/Usuario';

/**
 * Popula o banco com dados de exemplo. Repare como produtos de categorias
 * diferentes possuem `atributos` com chaves totalmente distintas: e o schema
 * flexivel do MongoDB em acao.
 */
async function seed() {
  await connectDatabase();
  console.log('[seed] Limpando colecoes...');
  await Promise.all([
    Usuario.deleteMany({}),
    Produto.deleteMany({}),
    Carrinho.deleteMany({}),
    Pedido.deleteMany({}),
  ]);

  console.log('[seed] Criando usuarios...');
  const senhaHash = await bcrypt.hash('senha123', 10);
  await Usuario.create([
    { nome: 'Admin', email: 'admin@loja.com', senhaHash, role: 'admin' },
    { nome: 'Cliente Demo', email: 'cliente@loja.com', senhaHash, role: 'cliente' },
  ]);

  console.log('[seed] Criando produtos (atributos variando por categoria)...');
  await Produto.create([
    // --- ROUPAS: atributos cor/tamanho/material ---
    {
      nome: 'Camiseta Basica',
      descricao: 'Camiseta de algodao confortavel para o dia a dia',
      preco: 79.9,
      estoque: 50,
      categoria: 'roupa',
      imagemUrl: 'https://picsum.photos/seed/camiseta/600/600',
      atributos: { cor: 'azul', tamanho: 'M', material: 'algodao' },
    },
    {
      nome: 'Calca Jeans Slim',
      descricao: 'Calca jeans modelagem slim com elastano',
      preco: 199.9,
      estoque: 30,
      categoria: 'roupa',
      imagemUrl: 'https://picsum.photos/seed/calca/600/600',
      atributos: { cor: 'preto', tamanho: '42', material: 'jeans' },
    },
    {
      nome: 'Jaqueta Corta-Vento',
      descricao: 'Jaqueta leve e impermeavel',
      preco: 259.9,
      estoque: 0, // sem estoque: util para testar a validacao no checkout
      categoria: 'roupa',
      imagemUrl: 'https://picsum.photos/seed/jaqueta/600/600',
      atributos: { cor: 'verde', tamanho: 'G', material: 'nylon' },
    },
    // --- ELETRONICOS: atributos processador/ram/polegadas ---
    {
      nome: 'Notebook Pro 14',
      descricao: 'Notebook para trabalho e desenvolvimento',
      preco: 5499.0,
      estoque: 12,
      categoria: 'eletronico',
      imagemUrl: 'https://picsum.photos/seed/notebook/600/600',
      atributos: { processador: 'Intel i7', ram: '16GB', polegadas: 14, armazenamento: '512GB SSD' },
    },
    {
      nome: 'Smartphone X',
      descricao: 'Smartphone com camera tripla e tela OLED',
      preco: 3299.0,
      estoque: 25,
      categoria: 'eletronico',
      imagemUrl: 'https://picsum.photos/seed/smartphone/600/600',
      atributos: { processador: 'Snapdragon 8', ram: '8GB', polegadas: 6.5, bateria: '5000mAh' },
    },
    {
      nome: 'Fone Bluetooth',
      descricao: 'Fone sem fio com cancelamento de ruido',
      preco: 449.0,
      estoque: 40,
      categoria: 'eletronico',
      imagemUrl: 'https://picsum.photos/seed/fone/600/600',
      atributos: { conexao: 'Bluetooth 5.3', autonomia: '30h', cancelamentoRuido: true },
    },
  ]);

  // Garante que os indices declarados nos schemas existam no banco.
  await Promise.all([Produto.syncIndexes(), Usuario.syncIndexes()]);

  console.log('[seed] Concluido!');
  console.log('       admin@loja.com / senha123 (admin)');
  console.log('       cliente@loja.com / senha123 (cliente)');
  await disconnectDatabase();
}

seed().catch((err) => {
  console.error('[seed] Erro:', err);
  process.exit(1);
});
