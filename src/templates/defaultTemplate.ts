import type { Template } from '@pdfme/common';
import { BLANK_PDF } from '@pdfme/common';

export const defaultTemplate: Template = {
  basePdf: BLANK_PDF,
  schemas: [
    [
      {
        name: 'firstName',
        type: 'text',
        position: { x: 20, y: 20 },
        width: 80,
        height: 10,
      },
      {
        name: 'lastName',
        type: 'text',
        position: { x: 20, y: 35 },
        width: 80,
        height: 10,
      },
      {
        name: 'email',
        type: 'text',
        position: { x: 20, y: 50 },
        width: 120,
        height: 10,
      },
      {
        name: 'company',
        type: 'text',
        position: { x: 20, y: 65 },
        width: 120,
        height: 10,
      },
      {
        name: 'logo',
        type: 'image',
        position: { x: 150, y: 20 },
        width: 40,
        height: 20,
      },
      {
        name: 'profileQr',
        type: 'qrcode',
        position: { x: 150, y: 50 },
        width: 40,
        height: 40,
      }
    ]
  ],
};
