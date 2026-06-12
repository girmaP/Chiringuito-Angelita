import './globals.css';
import type { Metadata } from 'next';
export const metadata:Metadata={metadataBase:new URL('https://chiringuito-angelita.local'),title:{default:'Chiringuito Angelita | Marisquería y freiduría mediterránea',template:'%s | Chiringuito Angelita'},description:'Marisco fresco, arroces, tapas y cocina mediterránea en Cerdanyola del Vallès.',openGraph:{title:'Chiringuito Angelita',description:'Marisquería y freiduría mediterránea.',images:['/assets/logo-chiringuito-angelita.png']}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="es"><body>{children}</body></html>}
