import fs from 'node:fs';
import path from 'node:path';
import { generate } from '@pdfme/generator';
import { barcodes, image, text } from '@pdfme/schemas';
import { defaultInputs } from '../src/templates/defaultInputs';
import { defaultTemplate } from '../src/templates/defaultTemplate';

const plugins = {
  text,
  image,
  qrcode: barcodes.qrcode,
};

const pdf = await generate({
  template: defaultTemplate,
  inputs: [defaultInputs],
  plugins,
});

const outputPath = path.resolve(process.cwd(), 'output.pdf');
fs.writeFileSync(outputPath, Buffer.from(pdf));
console.log(`Generated PDF at ${outputPath}`);
