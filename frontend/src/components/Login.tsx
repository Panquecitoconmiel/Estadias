import { Lock, User } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { esDemo } from '../utils/catalogo';
import { Logo } from './Logo';

const USUARIOS_DEMO = [
  ['admin', 'Administrador'], ['g.administrativo', 'Gerente administrativo'], ['g.trafico', 'Gerente de tráfico'],
  ['g.mantenimiento', 'Gerente de mantenimiento'], ['usuario', 'Usuario'],
] as const;
const CONTRASENA_DEMO = 'Demo2026!';

const CAMPO = 'h-11 w-full rounded-md border border-gray-300 pl-10 pr-3 text-base placeholder:text-gray-500';
const ICONO = 'pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500';

export function Login() {
  const { iniciarSesion, aviso } = useAuth();
  const [usuario, setUsuario] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [olvido, setOlvido] = useState(false);

  const entrar = async (nombre: string, clave: string) => {
    setError(null);
    setEnviando(true);
    try {
      await iniciarSesion(nombre, clave);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo iniciar sesión.');
      setEnviando(false);
    }
  };
  const enviar = (e: FormEvent) => {
    e.preventDefault();
    if (!usuario.trim() || !contrasena) setError('Escribe tu usuario y tu contraseña.');
    else void entrar(usuario.trim(), contrasena);
  };

  return (
    <main className="grid min-h-screen place-items-center p-4">
      <div className="w-full max-w-md overflow-hidden rounded-lg bg-white shadow-lg">
        <div className="grid place-items-center bg-gray-50 p-7"><Logo className="h-32 w-32" /></div>
        <form onSubmit={enviar} className="space-y-5 p-8" noValidate>
          <h1 className="text-center text-2xl font-bold text-gray-800">Iniciar Sesión</h1>
          {(error ?? aviso) && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-800">{error ?? aviso}</p>}
          <label className="block text-sm font-medium text-gray-800">
            Usuario
            <span className="relative mt-1.5 block">
              <User className={ICONO} aria-hidden />
              <input className={CAMPO} name="username" autoComplete="username" autoCapitalize="none" placeholder="Ingrese su usuario" value={usuario} onChange={(e) => setUsuario(e.target.value)} />
            </span>
          </label>
          <label className="block text-sm font-medium text-gray-800">
            Contraseña
            <span className="relative mt-1.5 block">
              <Lock className={ICONO} aria-hidden />
              <input className={CAMPO} type="password" name="password" autoComplete="current-password" placeholder="Ingrese su contraseña" value={contrasena} onChange={(e) => setContrasena(e.target.value)} />
            </span>
          </label>
          <button type="submit" className="boton-primario h-11 w-full text-base" disabled={enviando}>{enviando ? 'Entrando...' : 'Iniciar Sesión'}</button>
          <div className="text-center text-sm">
            <button type="button" className="text-blue-700 hover:underline" aria-expanded={olvido} onClick={() => setOlvido(!olvido)}>¿Olvidó su contraseña?</button>
            {olvido && <p className="mt-2 text-gray-600">Pide al administrador del sistema que la restablezca.</p>}
          </div>
          {esDemo && (
            <div className="border-t border-gray-200 pt-5 text-sm text-gray-700">
              <p className="mb-3">Demostración con datos dummy. Entra con un usuario de prueba (contraseña <code className="font-semibold">{CONTRASENA_DEMO}</code>):</p>
              <div className="flex flex-wrap gap-2">
                {USUARIOS_DEMO.map(([nombre, texto]) => (
                  <button key={nombre} type="button" className="boton-secundario" disabled={enviando} onClick={() => void entrar(nombre, CONTRASENA_DEMO)}>{texto}</button>
                ))}
              </div>
            </div>
          )}
        </form>
        <p className="border-t border-gray-200 bg-gray-50 p-4 text-center text-xs text-gray-600">Sistema de Gestión de Flota, Transportes Don Trucking</p>
      </div>
    </main>
  );
}
