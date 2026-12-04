export function bindArticleShare(signal) {
  const article = document.querySelector('.news-article');
  if (!article || location.protocol === 'file:') return;

  const button = article.querySelector('.article-share');
  const field = article.querySelector('.article-url');
  const status = article.querySelector('.article-share-status');
  const href = location.origin + location.pathname;
  button.hidden = false;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(href);
      field.hidden = true;
      status.textContent = 'Ссылка скопирована';
    } catch {
      field.value = href;
      field.hidden = false;
      field.focus();
      field.select();
      status.textContent = 'Скопируйте выделенную ссылку';
    }
  }, { signal });
}
