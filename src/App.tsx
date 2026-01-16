import { useEffect, useMemo, useRef, useState } from 'react';
import type { Template } from '@pdfme/common';
import { Designer } from '@pdfme/ui';
import { generate } from '@pdfme/generator';
import { barcodes, image, text } from '@pdfme/schemas';
import { defaultInputs } from './templates/defaultInputs';
import { defaultTemplate } from './templates/defaultTemplate';

const plugins = {
  text,
  image,
  qrcode: barcodes.qrcode,
};

export default function App() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const designerRef = useRef<Designer | null>(null);
  const [savedTemplate, setSavedTemplate] = useState<Template>(defaultTemplate);
  const [isGenerating, setIsGenerating] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);

  useEffect(() => {
    if (!containerRef.current) {
      return;
    }

    const instance = new Designer({
      domContainer: containerRef.current,
      template: savedTemplate,
      plugins,
    });

    instance.onSaveTemplate((nextTemplate: Template) => {
      setSavedTemplate(nextTemplate);
      setLastSavedAt(new Date().toLocaleTimeString());
    });

    designerRef.current = instance;

    return () => {
      instance.destroy();
      designerRef.current = null;
    };
  }, []);

  const fieldNames = useMemo(
    () => Object.keys(defaultInputs).sort((a, b) => a.localeCompare(b)),
    []
  );

  const getCurrentTemplate = () => {
    const current = designerRef.current as
      | (Designer & { getTemplate?: () => Template })
      | null;
    if (current?.getTemplate) {
      return current.getTemplate();
    }
    return savedTemplate;
  };

  const handleExportTemplate = () => {
    const template = getCurrentTemplate();
    const blob = new Blob([JSON.stringify(template, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'template.json';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const handleGenerate = async () => {
    if (isGenerating) {
      return;
    }

    try {
      setIsGenerating(true);
      const template = getCurrentTemplate();
      const pdf = await generate({
        template,
        inputs: [defaultInputs],
        plugins,
      });
      const blob = new Blob([pdf.buffer], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank', 'noopener,noreferrer');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleResetTemplate = () => {
    const instance = designerRef.current;
    if (instance) {
      instance.updateTemplate(defaultTemplate);
    }
    setSavedTemplate(defaultTemplate);
  };

  return (
    <div className="app">
      <header className="toolbar">
        <div>
          <h1>PDF Editor</h1>
          <p className="subtitle">
            Design templates, add placeholders, and generate PDFs using open-source
            building blocks.
          </p>
        </div>
        <div className="actions">
          <button type="button" onClick={handleResetTemplate}>
            Reset Template
          </button>
          <button type="button" onClick={handleExportTemplate}>
            Export Template
          </button>
          <button type="button" onClick={handleGenerate} disabled={isGenerating}>
            {isGenerating ? 'Generating…' : 'Generate Sample PDF'}
          </button>
        </div>
      </header>

      <div className="content">
        <aside className="sidebar">
          <h2>Placeholder Fields</h2>
          <p>
            Use field names from the list below in your backend inputs. Each
            schema name becomes a placeholder you can fill dynamically.
          </p>
          <ul className="field-list">
            {fieldNames.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
          <p className="hint">
            Export the template JSON and send it to your backend for generation.
          </p>
        </aside>

        <main className="designer">
          <div ref={containerRef} className="designer-canvas" />
        </main>
      </div>

      <footer className="footer">
        <span>
          Last saved: {lastSavedAt ? lastSavedAt : 'not saved yet'}
        </span>
        <span>Template fields map to backend payload keys.</span>
      </footer>
    </div>
  );
}
