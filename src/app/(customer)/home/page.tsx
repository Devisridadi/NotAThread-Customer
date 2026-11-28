import type { Metadata } from 'next';
import { getHomeHero, HomeHero } from '@/modules/content';

export const metadata: Metadata = { title: 'My home' };

export default async function CustomerHomePage() {
  const hero = await getHomeHero();
  return <HomeHero content={hero} />;
}
