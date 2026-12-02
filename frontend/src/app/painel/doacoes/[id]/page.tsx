import { DetalheDoacaoPage } from '@/views/DetalheDoacaoPage';

export default async function Page({ params }: { params: Promise<{ id: string }> }) { const { id } = await params; return <DetalheDoacaoPage id={id} painelMode />; }
