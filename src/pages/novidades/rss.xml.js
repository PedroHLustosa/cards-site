import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import { url } from '../../lib/url.js';

export async function GET(context) {
  const posts = (await getCollection('novidades')).sort((a, b) => b.data.data.getTime() - a.data.data.getTime());
  return rss({
    title: 'Novidades do Cards',
    description: 'O que mudou em cada versão do app Cards.',
    site: new URL(url('/'), context.site),
    items: posts.map((p) => ({
      title: `v${p.data.versao}: ${p.data.titulo}`,
      description: p.data.resumo,
      pubDate: p.data.data,
      link: url(`/novidades/${p.id}/`),
    })),
    customData: '<language>pt-BR</language>',
  });
}
