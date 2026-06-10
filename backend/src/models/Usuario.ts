import { HydratedDocument, model, Schema } from 'mongoose';

export type Role = 'admin' | 'cliente';

export interface IUsuario {
  nome: string;
  email: string;
  senhaHash: string;
  role: Role;
  createdAt: Date;
  updatedAt: Date;
}

export type UsuarioDoc = HydratedDocument<IUsuario>;

const usuarioSchema = new Schema<IUsuario>(
  {
    nome: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      // INDICE UNICO: garante 1 conta por email e acelera o login (busca por email).
      unique: true,
      lowercase: true,
      trim: true,
    },
    // select:false -> o hash nunca volta nas queries por padrao (precisa pedir explicitamente no login).
    senhaHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['admin', 'cliente'], default: 'cliente' },
  },
  { timestamps: true },
);

export const Usuario = model<IUsuario>('Usuario', usuarioSchema);
