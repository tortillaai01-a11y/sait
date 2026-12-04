import { access, readdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const nonempty = (value) => typeof value === 'string' && value.trim().length > 0;
const images = new URL('../public/images/', import.meta.url);

function excerpt(text) {
  const line = text.replace(/\s+/g, ' ');
  if (line.length <= 160) return line;
  const short = line.slice(0, 157).replace(/\s+\S*$/, '');
  return (short || line.slice(0, 157)) + '…';
}

export async function loadNews(directory = new URL('../content/news/', import.meta.url)) {
  const files = await readdir(directory, { withFileTypes: true });
  const posts = await Promise.all(files.filter(file => file.isFile() && file.name.endsWith('.json')).map(async ({ name }) => {
    const slug = name.slice(0, -5);
    const path = directory instanceof URL ? new URL(name, directory) : resolve(directory, name);
    const post = JSON.parse((await readFile(path, 'utf8')).replace(/^\uFEFF/, ''));
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || !nonempty(post?.title)
      || !nonempty(post.text)
      || (post.image !== undefined && (!nonempty(post.image) || !/^(?:news\/)?[a-z0-9][a-z0-9_-]*\.(?:webp|jpe?g|png)$/i.test(post.image)))
      || (post.description !== undefined && !nonempty(post.description))
      || (post.imageAlt !== undefined && typeof post.imageAlt !== 'string') || !/^\d{4}-\d{2}-\d{2}$/.test(post.date)
      || !Number.isFinite(Date.parse(post.date)) || new Date(post.date).toISOString().slice(0, 10) !== post.date
    ) {
      throw new Error(`Invalid news article: ${name}`);
    }
    if (post.image) {
      await access(new URL(post.image, images)).catch(() => {
        throw new Error(`Missing news cover in public/images: ${post.image} (${name})`);
      });
    }
    const blocks = post.text.trim().split(/\r?\n\s*\r?\n/).map(block => {
      const heading = /^##\s+([^\r\n]+)$/.exec(block.trim());
      return heading ? { heading: true, text: heading[1] } : { heading: false, text: block.trim() };
    });
    const firstParagraph = blocks.find(block => !block.heading);
    if (!firstParagraph) throw new Error(`Missing news body: ${name}`);
    return { title: post.title.trim(), date: post.date, image: post.image, imageAlt: post.imageAlt ?? '',
      summary: post.description?.trim(), description: post.description?.trim() ?? excerpt(firstParagraph.text), blocks, route: `news/${slug}` };
  }));
  return posts.sort((first, second) => second.date.localeCompare(first.date) || first.route.localeCompare(second.route));
}
