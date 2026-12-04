export const base = import.meta.env?.BASE_URL ?? '/';
export const page = (name) => base + name + '/';
export const imageUrl = (name) => base + 'images/' + name;
export const videoUrl = base + 'video/master-web.mp4?v=2';
export const detailVideoUrl = (theme) => base + 'videos/' + theme + '.mp4';
