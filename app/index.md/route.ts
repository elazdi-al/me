import { MARKDOWN } from '@/app/markdown'

export const dynamic = 'force-static'

export function GET() {
  return new Response(MARKDOWN, {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  })
}
