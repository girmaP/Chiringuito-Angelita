import { AdminShell } from '@/components/AdminShell';
import { MessagesAdmin, ReviewsAdmin } from '@/components/AdminData';
export default function Mensajes(){return <AdminShell title="Mensajes y opiniones" description="Consulta contactos recibidos, opiniones publicadas y responde desde un único sitio."><div className="grid" style={{gap:24}}><MessagesAdmin/><ReviewsAdmin/></div></AdminShell>}
