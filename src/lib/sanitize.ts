const ALLOWED_TAGS = new Set([
  'P', 'BR', 'STRONG', 'B', 'EM', 'I', 'U', 'S', 'H1', 'H2', 'H3', 'H4',
  'UL', 'OL', 'LI', 'BLOCKQUOTE', 'PRE', 'CODE', 'A', 'IMG', 'SPAN', 'DIV',
]);

const DROP_ENTIRELY_TAGS = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'SVG']);

const SAFE_IMG_SRC_RE =
  /^(https:\/\/|data:image\/(png|jpeg|jpg|webp|gif);base64,)/i;

const SAFE_HREF_RE = /^(https?:|mailto:|#)/i;

export function sanitizeHtml(rawHtml: string): string {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(rawHtml, 'text/html');

    const cleanNode = (node: Node) => {
      const children = Array.from(node.childNodes);
      for (const child of children) {
        if (child.nodeType === Node.ELEMENT_NODE) {
          const el = child as HTMLElement;
          if (DROP_ENTIRELY_TAGS.has(el.tagName)) {
            el.remove();
            continue;
          }
          if (!ALLOWED_TAGS.has(el.tagName)) {
            const textNode = doc.createTextNode(el.textContent || '');
            el.replaceWith(textNode);
            continue;
          }
          for (const attr of Array.from(el.attributes)) {
            const name = attr.name.toLowerCase();
            const val = attr.value.trim();
            if (name.startsWith('on')) {
              el.removeAttribute(attr.name);
            } else if (name === 'href' && !SAFE_HREF_RE.test(val)) {
              el.removeAttribute(attr.name);
            } else if (name === 'src' && !SAFE_IMG_SRC_RE.test(val)) {
              el.removeAttribute(attr.name);
            } else if (!['href', 'src', 'alt', 'title', 'target', 'rel', 'class'].includes(name)) {
              el.removeAttribute(attr.name);
            }
          }
          if (el.tagName === 'IMG' && !el.getAttribute('src')) {
            el.remove();
            continue;
          }
          if (el.tagName === 'A') {
            el.setAttribute('target', '_blank');
            el.setAttribute('rel', 'noopener noreferrer');
          }
          cleanNode(el);
        }
      }
    };

    cleanNode(doc.body);
    return doc.body.innerHTML;
  } catch {
    return '';
  }
}
