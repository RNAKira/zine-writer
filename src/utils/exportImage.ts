import html2canvas from 'html2canvas';

export async function exportToImage(element: HTMLElement, filename: string, targetPixelWidth: number = 1206): Promise<void> {
  const clone = element.cloneNode(true) as HTMLElement;

  const articleRender = element.querySelector('.article-render') as HTMLElement;
  const contentWidth = articleRender ? articleRender.offsetWidth : 375;

  const targetWidth = Math.min(Math.max(targetPixelWidth, 950), 1400);
  const scale = targetWidth / contentWidth;

  const computedStyle = getComputedStyle(element);
  const fontSize = parseInt(computedStyle.fontSize) || 16;
  const sidePadding = Math.max(12, Math.round(fontSize * 0.8));

  clone.style.position = 'fixed';
  clone.style.top = '-9999px';
  clone.style.left = '-9999px';
  clone.style.width = `${contentWidth}px`;
  clone.style.maxWidth = `${contentWidth}px`;
  clone.style.margin = '0';
  clone.style.borderRadius = '0';
  clone.style.boxShadow = 'none';

  const clonedArticleRender = clone.querySelector('.article-render') as HTMLElement;
  if (clonedArticleRender) {
    clonedArticleRender.style.maxWidth = `${contentWidth}px`;
  }

  const articleBody = clone.querySelector('.article-body') as HTMLElement;
  if (articleBody) {
    articleBody.style.paddingLeft = `${sidePadding}px`;
    articleBody.style.paddingRight = `${sidePadding}px`;
    articleBody.style.maxWidth = '100%';
    articleBody.style.boxSizing = 'border-box';
  }

  const articleHeader = clone.querySelector('.article-header') as HTMLElement;
  if (articleHeader) {
    articleHeader.style.paddingLeft = `${sidePadding}px`;
    articleHeader.style.paddingRight = `${sidePadding}px`;
  }

  const articleFooter = clone.querySelector('.article-footer') as HTMLElement;
  if (articleFooter) {
    articleFooter.style.paddingLeft = `${sidePadding}px`;
    articleFooter.style.paddingRight = `${sidePadding}px`;
  }

  document.body.appendChild(clone);

  try {
    const canvas = await html2canvas(clone, {
      scale: scale,
      useCORS: true,
      allowTaint: true,
      backgroundColor: getComputedStyle(element).getPropertyValue('--background-color') || '#faf9f7',
      logging: false,
    });

    const link = document.createElement('a');
    link.download = `${filename}.png`;
    link.href = canvas.toDataURL('image/png', 1.0);
    link.click();
  } finally {
    document.body.removeChild(clone);
  }
}

export function generateFileName(title: string): string {
  const date = new Date().toISOString().slice(0, 10);
  const sanitized = title.replace(/[^\w\u4e00-\u9fff]/g, '_').slice(0, 30);
  return `zine_${sanitized}_${date}`;
}
