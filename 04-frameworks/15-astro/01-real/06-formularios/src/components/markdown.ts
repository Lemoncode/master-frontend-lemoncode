import { Marked } from 'marked';
import hljs from 'highlight.js';

// Map unsupported languages to similar ones
const languageMap: Record<string, string> = {
  astro: 'jsx',
  svelte: 'html',
  vue: 'html',
};

const highlight = (code: string, lang: string) => {
  if (!lang) return hljs.highlightAuto(code).value;

  try {
    const effectiveLang = hljs.getLanguage(lang) ? lang : languageMap[lang];
    return effectiveLang && hljs.getLanguage(effectiveLang)
      ? hljs.highlight(code, { language: effectiveLang }).value
      : hljs.highlightAuto(code).value;
  } catch {
    return hljs.highlightAuto(code).value;
  }
};

// Created once when the module loads: configuring the global `marked` inside
// a component's frontmatter would add another renderer on every render.
const marked = new Marked({
  gfm: true,
  renderer: {
    link(token) {
      const text = this.parser.parseInline(token.tokens);
      return `<a href="${token.href}" target="_blank" rel="noopener noreferrer">${text}</a>`;
    },
    code(token) {
      const lang = token.lang || '';
      const langClass = lang ? `language-${lang}` : '';

      return `<div class="mb-6 mt-6 rounded-xl overflow-clip">
        <div class="flex justify-between items-center bg-gray-800 dark:bg-gray-700 text-gray-300 px-4 py-2 text-sm ">
          <span class="font-mono text-xs uppercase tracking-wide">${lang || 'code'}</span>
          <button 
            class="copy-btn cursor-pointer hover:text-white"
            data-code="${token.text.replace(/"/g, '&quot;').replace(/'/g, '&#39;')}">
            Copy
          </button>
        </div>
        <pre><code class="hljs ${langClass}">${highlight(token.text, lang)}</code></pre>
      </div>`;
    },
  },
});

export const markdownToHtml = async (content: string) => await marked.parse(content);
