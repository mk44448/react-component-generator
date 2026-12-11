import { createRoot } from 'react-dom/client';
import { LiveError, LivePreview, LiveProvider } from 'react-live';

const container = document.getElementById('preview-root')!;
const code = JSON.parse(document.getElementById('preview-code')!.textContent!) as string;

createRoot(container).render(
  <LiveProvider code={code} noInline>
    <div className="preview-render"><LivePreview /></div>
    <LiveError className="preview-error" />
  </LiveProvider>,
);

new ResizeObserver(([entry]) => {
  window.parent.postMessage({ previewHeight: Math.ceil(entry.contentRect.height) }, '*');
}).observe(container);
