import { useEffect, useRef, useState } from 'react';
import previewScript from 'virtual:preview-script';

const inlinePreviewScript = previewScript.replace(/<\/script/gi, '<\\/script');

interface LivePreviewProps {
  code: string;
}

export function LivePreview({ code }: LivePreviewProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(240);

  useEffect(() => {
    const handleResize = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow || event.origin !== 'null') return;
      const nextHeight = event.data?.previewHeight;
      if (typeof nextHeight === 'number' && Number.isFinite(nextHeight)) {
        setHeight(Math.max(240, Math.min(1000, nextHeight)));
      }
    };

    window.addEventListener('message', handleResize);
    return () => window.removeEventListener('message', handleResize);
  }, []);

  const previewCode = JSON.stringify(code).replace(/</g, '\\u003c');
  const document = `<!doctype html><html lang="ko"><meta charset="utf-8">
    <style>
      *, *::before, *::after { box-sizing: border-box; }
      body { margin: 0; font-family: "Segoe UI", "Malgun Gothic", sans-serif; }
      button, input, select, textarea { font: inherit; }
      .preview-render { display: grid; place-items: center; min-height: 240px; padding: clamp(10px, 2.5vw, 25px); }
      .preview-error { margin: 0; padding: 12px 15px; border-top: 1px solid #c68c91; background: #fce9ed; color: #831f39; font: 0.88rem monospace; white-space: pre-wrap; overflow-wrap: anywhere; }
    </style>
    <div id="preview-root"></div>
    <script type="application/json" id="preview-code">${previewCode}</script>
    <script>${inlinePreviewScript}</script>
  </html>`;

  return (
    <div className="preview-panel">
      <div className="panel-header">
        <h3>미리보기</h3>
      </div>
      <div className="preview-content">
        <iframe
          ref={frame}
          className="preview-frame"
          title="컴포넌트 미리보기"
          sandbox="allow-scripts"
          srcDoc={document}
          style={{ height }}
        />
      </div>
    </div>
  );
}
