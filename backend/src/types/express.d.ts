import type { UsuarioToken } from './usuario';

declare global {
  namespace Express {
    interface Request {
      user?: UsuarioToken;
    }
  }
}
