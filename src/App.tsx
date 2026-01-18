import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import type { Template } from '@pdfme/common';
import { Designer } from '@pdfme/ui';
import { generate } from '@pdfme/generator';
import { barcodes, image, text } from '@pdfme/schemas';
import { defaultInputs } from './templates/defaultInputs';
import { defaultTemplate } from './templates/defaultTemplate';
import { draftTemplate } from './templates/draftTemplate';

const plugins = {
  text,
  image,
  qrcode: barcodes.qrcode,
};

export default function App() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const designerRef = useRef<Designer | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const templateInputRef = useRef<HTMLInputElement | null>(null);
  const [savedTemplate, setSavedTemplate] = useState<Template>(defaultTemplate);
  const [isGenerating, setIsGenerating] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [mode, setMode] = useState<'template' | 'draft'>('template');
  const [draftText, setDraftText] = useState('');
  const [basePdfName, setBasePdfName] = useState('Blank PDF');
  const savedTemplateRef = useRef(savedTemplate);

  useEffect(() => {
    savedTemplateRef.current = savedTemplate;
  }, [savedTemplate]);

  useEffect(() => {
    if (mode !== 'template' || !containerRef.current) {
      return;
    }

    const instance = new Designer({
      domContainer: containerRef.current,
      template: savedTemplateRef.current,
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
  }, [mode]);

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

  const buildPreviewInputs = (template: Template) => {
    type Schema = {
      name: string;
      type?: string;
      content?: string;
      value?: string;
      text?: string;
      defaultValue?: string;
    };

    const entries = template.schemas.flatMap((page: Schema[]) =>
      page.map((schema) => {
        const fallback =
          schema.content ??
          schema.value ??
          schema.text ??
          schema.defaultValue ??
          `[${schema.name}]`;
        const inputValue = defaultInputs[schema.name as keyof typeof defaultInputs] ?? fallback;
        return [schema.name, inputValue];
      })
    );

    return Object.fromEntries(entries);
  };

  const createEditedPdf = async () => {
    const template = getCurrentTemplate();
    const pdf = await generate({
      template,
      inputs: [buildPreviewInputs(template)],
      plugins,
    });
    return { pdf, template };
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

  const handleGenerateDraft = async () => {
    if (isGenerating) {
      return;
    }

    try {
      setIsGenerating(true);
      const body = draftText.trim() === '' ? ' ' : draftText.replace(/\r\n/g, '\n');
      const pdf = await generate({
        template: draftTemplate,
        inputs: [{ body }],
        plugins,
      });
      const blob = new Blob([pdf.buffer], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank', 'noopener,noreferrer');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadEditedPdf = async () => {
    if (isGenerating) {
      return;
    }

    try {
      setIsGenerating(true);
      const { pdf } = await createEditedPdf();
      const blob = new Blob([pdf.buffer], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      const baseName = basePdfName.toLowerCase().endsWith('.pdf')
        ? basePdfName.slice(0, -4)
        : basePdfName;
      anchor.href = url;
      anchor.download = `${baseName || 'edited'}-edited.pdf`;
      anchor.click();
      URL.revokeObjectURL(url);
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePrintEditedPdf = async () => {
    if (isGenerating) {
      return;
    }

    try {
      setIsGenerating(true);
      const { pdf } = await createEditedPdf();
      const blob = new Blob([pdf.buffer], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const printWindow = window.open(url, '_blank', 'noopener,noreferrer');
      if (printWindow) {
        printWindow.addEventListener('load', () => {
          printWindow.focus();
          printWindow.print();
        });
      }
      setTimeout(() => URL.revokeObjectURL(url), 10000);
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
    setBasePdfName('Blank PDF');
  };

  const handleClearDraft = () => {
    setDraftText('');
  };

  const handleUploadPdfClick = () => {
    fileInputRef.current?.click();
  };

  const handleImportTemplateClick = () => {
    templateInputRef.current?.click();
  };

  const handleUploadPdf = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      window.alert('Please select a PDF file.');
      event.target.value = '';
      return;
    }

    const buffer = await file.arrayBuffer();
    const nextTemplate: Template = {
      basePdf: new Uint8Array(buffer),
      schemas: [[]],
    };

    setSavedTemplate(nextTemplate);
    setBasePdfName(file.name);
    setLastSavedAt(null);
    setMode('template');

    if (designerRef.current) {
      designerRef.current.updateTemplate(nextTemplate);
    }

    event.target.value = '';
  };

  const handleImportTemplate = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    if (file.type !== 'application/json' && !file.name.toLowerCase().endsWith('.json')) {
      window.alert('Please select a template JSON file.');
      event.target.value = '';
      return;
    }

    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Template;
      if (!parsed || typeof parsed !== 'object' || !('schemas' in parsed)) {
        throw new Error('Invalid template.');
      }

      setSavedTemplate(parsed);
      setLastSavedAt(new Date().toLocaleTimeString());
      setMode('template');
      setBasePdfName('Imported Template');

      if (designerRef.current) {
        designerRef.current.updateTemplate(parsed);
      }
    } catch (error) {
      window.alert('Unable to import template. Please check the JSON file.');
      console.error(error);
    } finally {
      event.target.value = '';
    }
  };

  const isDraftMode = mode === 'draft';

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
          <div className="mode-toggle">
            <button
              type="button"
              className={!isDraftMode ? 'active' : undefined}
              onClick={() => setMode('template')}
            >
              Template Designer
            </button>
            <button
              type="button"
              className={isDraftMode ? 'active' : undefined}
              onClick={() => setMode('draft')}
            >
              Draft Editor
            </button>
          </div>
          {isDraftMode ? (
            <>
              <button type="button" onClick={handleClearDraft}>
                Clear Draft
              </button>
              <button type="button" onClick={handleGenerateDraft} disabled={isGenerating}>
                {isGenerating ? 'Generating…' : 'Download Draft PDF'}
              </button>
            </>
          ) : (
            <>
              <button type="button" onClick={handleUploadPdfClick}>
                Upload PDF
              </button>
              <button type="button" onClick={handleImportTemplateClick}>
                Import Template
              </button>
              <button type="button" onClick={handleResetTemplate}>
                Reset Template
              </button>
              <button type="button" onClick={handleDownloadEditedPdf} disabled={isGenerating}>
                {isGenerating ? 'Generating…' : 'Download Edited PDF'}
              </button>
              <button type="button" onClick={handlePrintEditedPdf} disabled={isGenerating}>
                Print Edited PDF
              </button>
              <button type="button" onClick={handleExportTemplate}>
                Export Template
              </button>
              <button type="button" onClick={handleGenerate} disabled={isGenerating}>
                {isGenerating ? 'Generating…' : 'Generate Sample PDF'}
              </button>
            </>
          )}
        </div>
      </header>

      <div className="content">
        <aside className="sidebar">
          {isDraftMode ? (
            <>
              <h2>Draft Document</h2>
              <p>
                Type directly in the editor to create a simple document. Line breaks are
                preserved when you export the PDF.
              </p>
              <p className="hint">
                This is plain text, so advanced formatting like bold or tables is not
                supported yet.
              </p>
            </>
          ) : (
            <>
              <h2>Placeholder Fields</h2>
              <p>
                Use field names from the list below in your backend inputs. Each
                schema name becomes a placeholder you can fill dynamically.
              </p>
              <div className="base-pdf">
                Base PDF: <span>{basePdfName}</span>
              </div>
              <ul className="field-list">
                {fieldNames.map((name) => (
                  <li key={name}>{name}</li>
                ))}
              </ul>
              <p className="hint">
                Export the template JSON and send it to your backend for generation.
              </p>
            </>
          )}
        </aside>

        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf"
          onChange={handleUploadPdf}
          className="hidden-file-input"
        />
        <input
          ref={templateInputRef}
          type="file"
          accept="application/json,.json"
          onChange={handleImportTemplate}
          className="hidden-file-input"
        />

        {isDraftMode ? (
          <main className="draft">
            <div className="draft-page">
              <textarea
                className="draft-textarea"
                placeholder="Start typing your document..."
                value={draftText}
                onChange={(event) => setDraftText(event.target.value)}
              />
            </div>
          </main>
        ) : (
          <main className="designer">
            <div ref={containerRef} className="designer-canvas" />
          </main>
        )}
      </div>

      <footer className="footer">
        <span>
          {isDraftMode
            ? 'Draft mode: plain text PDF export.'
            : `Last saved: ${lastSavedAt ? lastSavedAt : 'not saved yet'}`}
        </span>
        <span>Template fields map to backend payload keys.</span>
      </footer>
    </div>
  );
}
