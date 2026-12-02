import { FichaAnimalPage } from '@/views/FichaAnimalPage';

export default async function Page({ params }: { params: Promise<{ id: string }> }) { const { id } = await params; return <FichaAnimalPage id={id} />; }
