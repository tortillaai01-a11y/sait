import { readdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const topics = new Set(['parts', 'truckrepairs', 'cargotransportation']);
const nonempty = (value) => typeof value === 'string' && value.trim().length > 0;

export async function loadNews(directory = new URL('../content/news/', import.meta.url)) {
  const files = await readdir(directory, { withFileTypes: true });
  const posts = await Promise.all(files.filter(file => file.isFile() && file.name.endsWith('.json')).map(async ({ name }) => {
    const slug = name.slice(0, -5);
    const path = directory instanceof URL ? new URL(name, directory) : resolve(directory, name);
    const post = JSON.parse(await readFile(path, 'utf8'));
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || !topics.has(post?.topic)
      || !nonempty(post.title) || !nonempty(post.description) || !/^\d{4}-\d{2}-\d{2}$/.test(post.date)
      || !Number.isFinite(Date.parse(post.date)) || new Date(post.date).toISOString().slice(0, 10) !== post.date
      || !Array.isArray(post.sections) || !post.sections.length || !post.sections.every(section =>
        nonempty(section?.heading) && Array.isArray(section.paragraphs) && section.paragraphs.length && section.paragraphs.every(nonempty))) {
      throw new Error(`Invalid news article: ${name}`);
    }
    return { ...post, route: `news/${slug}` };
  }));
  return posts.sort((first, second) => second.date.localeCompare(first.date) || first.route.localeCompare(second.route));
}
