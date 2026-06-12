import Link from 'next/link';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { PageTitle } from '@/components/PageTitle';
import { decorativeImages } from '@/data/content';

export default function Sobre(){
  return <><Header/><main>
    <PageTitle eyebrow="Sobre nosotros" title="Cocina marinera, trato cercano y producto de mercado." lead="Chiringuito Angelita no busca parecer una web de lujo fría: quiere transmitir una mesa real, familiar y cuidada, con arroces, marisco y frituras de toda la vida."/>
    <section className="section about-story"><div className="container split editorial about-hero-grid"><div className="about-copy"><div className="eyebrow">Nuestra historia</div><h2 className="title">Una casa para comer pescado, arroz y marisco sin complicaciones.</h2><p className="lead">La propuesta de Angelita gira alrededor de una idea sencilla: seleccionar buen producto, cocinarlo con respeto y servirlo en un ambiente donde apetece quedarse. Platos reconocibles, raciones generosas y una carta marinera organizada para elegir fácil.</p><p className="lead">Arroces para compartir, marisco según mercado, tapas tradicionales y frituras limpias. Una cocina mediterránea cercana, con sabor de restaurante familiar y presentación cuidada.</p><ul className="icon-list"><li>🦐 Producto fresco y de temporada</li><li>🥘 Arroces y fideuás para mesa completa</li><li>🍋 Frituras ligeras, tapas y entrantes clásicos</li><li>🍷 Sobremesa tranquila y atención cercana</li></ul><Link href="/reservar" className="btn btn-primary">Reservar mesa</Link></div><div className="about-collage"><img className="big" src={decorativeImages.about} alt="Mesa tradicional de restaurante"/><img src={decorativeImages.menu} alt="Producto marinero"/><img src={decorativeImages.chef} alt="Cocina de producto"/></div></div></section>
    <section className="section tight"><div className="container values-row"><article><span>01</span><h3>Producto</h3><p>Platos que dependen de mercado, temporada y buena materia prima.</p></article><article><span>02</span><h3>Tradición</h3><p>Recetas reconocibles: arroces, marisco, pescados, tapas y frituras.</p></article><article><span>03</span><h3>Cercanía</h3><p>Una experiencia clara: reservar, sentarse, elegir y disfrutar sin artificios.</p></article></div></section>
    <section className="section paper-section"><div className="container cta-band"><div><div className="eyebrow">La experiencia Angelita</div><h2>Reserva tu mesa y disfruta del sabor del mar.</h2></div><Link href="/reservar" className="btn btn-light">Reservar ahora</Link></div></section>
  </main><Footer/></>;
}
