// ============================================================================
// HTML RENDERER - Converts HTML to text for terminal display
// ============================================================================

export function renderHtmlToText(html: string): string {
  let text = html;

  // Remove script and style tags and their content
  text = text.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '');
  text = text.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '');

  // Convert block-level elements to newlines
  const blockElements = ['p', 'div', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li', 'tr', 'blockquote', 'pre', 'hr', 'br', 'header', 'footer', 'section', 'article', 'nav', 'aside'];
  for (const tag of blockElements) {
    text = text.replace(new RegExp(`</${tag}>`, 'gi'), '\n');
  }

  // Remove HTML tags
  text = text.replace(/<[^>]+>/g, ' ');

  // Decode HTML entities
  text = text.replace(/&amp;/g, '&');
  text = text.replace(/&lt;/g, '<');
  text = text.replace(/&gt;/g, '>');
  text = text.replace(/&quot;/g, '"');
  text = text.replace(/&#39;/g, "'");
  text = text.replace(/&nbsp;/g, ' ');

  // Collapse whitespace
  text = text.replace(/\s+/g, ' ').trim();

  return text;
}

export function extractLinks(html: string): Array<{ text: string; href: string }> {
  const links: Array<{ text: string; href: string }> = [];
  const regex = /<a[^>]+href=["']([^"']+)["'][^>]*>([^<]+)/gi;
  let match;
  while ((match = regex.exec(html)) !== null) {
    links.push({ href: match[1], text: match[2].trim() });
  }
  return links;
}

export function extractForms(html: string): Array<{ action?: string; method: string; fields: Array<{ name: string; type: string; value?: string }> }> {
  const forms: Array<{ action?: string; method: string; fields: Array<{ name: string; type: string; value?: string }> }> = [];
  const formRegex = /<form[^>]*>([\s\S]*?)<\/form>/gi;
  let formMatch;
  while ((formMatch = formRegex.exec(html)) !== null) {
    const formHtml = formMatch[0];
    const actionMatch = formHtml.match(/action=["']([^"']*)["']/i);
    const methodMatch = formHtml.match(/method=["']([^"']*)["']/i);
    const inputs: Array<{ name: string; type: string; value?: string }> = [];
    const inputRegex = /<input[^>]*>/gi;
    let inputMatch;
    while ((inputMatch = inputRegex.exec(formHtml)) !== null) {
      const inputTag = inputMatch[0];
      const nameMatch = inputTag.match(/name=["']([^"']*)["']/i);
      const typeMatch = inputTag.match(/type=["']([^"']*)["']/i);
      const valueMatch = inputTag.match(/value=["']([^"']*)["']/i);
      if (nameMatch) {
        inputs.push({
          name: nameMatch[1],
          type: typeMatch ? typeMatch[1].toLowerCase() : 'text',
          value: valueMatch ? valueMatch[1] : undefined,
        });
      }
    }
    forms.push({
      action: actionMatch ? actionMatch[1] : undefined,
      method: methodMatch ? methodMatch[1].toUpperCase() : 'GET',
      fields: inputs,
    });
  }
  return forms;
}

export function extractTitle(html: string): string {
  const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return match ? match[1].trim() : '';
}
