// Gera o CSS do Tailwind e injeta no index.html. Rode `npm run build:css` após usar classes novas.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const block = /<style id="tw">[\s\S]*?<\/style>/;
const html = readFileSync('index.html', 'utf8');
if (!block.test(html)) throw new Error('Marcador <style id="tw"> não encontrado no index.html');

// Varre o HTML sem o CSS já gerado, para classes removidas saírem do resultado.
writeFileSync('.tw-content.html', html.replace(block, ''));
writeFileSync('.tw-input.css', '@tailwind base;\n@tailwind components;\n@tailwind utilities;\n');
const css = execFileSync('npx', ['tailwindcss', '-i', '.tw-input.css', '--content', '.tw-content.html', '--minify'], { encoding: 'utf8' });
writeFileSync('index.html', html.replace(block, () => `<style id="tw">${css.trim()}</style>`));
execFileSync('rm', ['-f', '.tw-content.html', '.tw-input.css']);
