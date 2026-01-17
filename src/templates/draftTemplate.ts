import type { Template } from '@pdfme/common';
import { BLANK_PDF } from '@pdfme/common';

export const draftTemplate: Template = {
  basePdf: BLANK_PDF,
  schemas: [
    [
      {
        name: 'body',
        type: 'text',
        position: { x: 20, y: 20 },
        width: 170,
        height: 250,
      },
    ],
  ],
};
