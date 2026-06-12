import Image from 'next/image';
import { LoginForm } from '@/components/LoginForm';

export const metadata = { title: 'Acceso privado | Chiringuito Angelita', robots: { index: false, follow: false } };

export default function Login() {
  return (
    <main className="login-page">
      <section className="login-card admin-card">
        <Image src="/assets/logo-chiringuito-angelita.png" width={132} height={132} alt="Logo Chiringuito Angelita" priority />
        <div className="eyebrow">Acceso privado</div>
        <h1 className="serif">Panel de gestión</h1>
        <p>Área interna para gestionar reservas, carta, galería, opiniones y datos del restaurante.</p>
        <LoginForm />
      </section>
    </main>
  );
}
