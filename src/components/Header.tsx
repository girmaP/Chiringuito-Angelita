'use client';
import Link from 'next/link';
import Image from 'next/image';
import { Menu, X, Phone, MapPin, Instagram } from 'lucide-react';
import { useState } from 'react';
import { site } from '@/data/content';
const links=[['Inicio','/'],['Carta','/carta'],['Menú','/menu'],['Sobre nosotros','/sobre-nosotros'],['Contacto','/contacto']];
export function Header(){const [open,setOpen]=useState(false);return <header className="site-header"><div className="topbar"><div className="container"><span><MapPin size={13}/> {site.address}</span><span><Phone size={13}/> {site.phone} &nbsp; <Instagram size={13}/> @chiringuito_angelita</span></div></div><div className="container nav"><Link className="brand" href="/"><Image priority src="/assets/logo-chiringuito-angelita.png" width={90} height={90} alt="Logo Chiringuito Angelita"/><span>{site.name}</span></Link><nav className="nav-links">{links.map(([l,h])=><Link key={h} href={h}>{l}</Link>)}</nav><div className="nav-actions"><Link className="btn btn-primary" href="/reservar">Reservar mesa</Link><a href={site.instagram} target="_blank" rel="noreferrer">IG</a></div><button className="hamb" aria-label="Abrir menú" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button></div><div className={`mobile-menu ${open?'open':''}`}>{links.map(([l,h])=><Link onClick={()=>setOpen(false)} key={h} href={h}>{l}</Link>)}<Link className="btn btn-primary" href="/reservar">Reservar mesa</Link></div>{site.temporarilyClosed&&<div className="container closed-banner">{site.temporaryMessage}</div>}</header>}
