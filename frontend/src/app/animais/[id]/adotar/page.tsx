import { SolicitarAdocaoPage } from '@/views/SolicitarAdocaoPage';

export default async function Page({ params }: { params: Promise<{ id: string }> }) { const { id } = await params; return <SolicitarAdocaoPage id={id} />; }
