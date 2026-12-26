import { Dragon } from '@/components/dragon'
import { Hero } from '@/components/hero'
import { Home } from '@/components/home'

export default function Page() {
  return <Home hero={<Hero />} dragon={<Dragon />} />
}
