/* Gera os PNGs da marca a partir dos SVGs e das fontes embutidas.
   Uso: node gerar-pngs.mjs   (requer playwright + fontes.json) */
import { chromium } from 'playwright';  // npm i -D playwright
import fs from 'fs';

const F = JSON.parse(fs.readFileSync(new URL('./fontes.json', import.meta.url)));
const fontes = `
@font-face{font-family:'Fraunces';src:url(data:font/woff2;base64,${F.fraunces}) format('woff2');font-weight:400 700}
@font-face{font-family:'Instrument';src:url(data:font/woff2;base64,${F.instrument}) format('woff2');font-weight:400 700}
@font-face{font-family:'DMMono';src:url(data:font/woff2;base64,${F.dmmono500}) format('woff2');font-weight:500}
*{margin:0;box-sizing:border-box;font-optical-sizing:none;font-variation-settings:'opsz' 20}`;

const PECA = (cor, vazado) => `
<path d="M50 86 C44 72 29 58 29 36 a21 21 0 1 1 42 0 c0 22 -15 36 -21 50 Z" fill="${cor}"/>
<g stroke="${vazado}" stroke-width="7" stroke-linecap="round">
  <line x1="43" y1="29" x2="57" y2="43"/><line x1="57" y1="29" x2="43" y2="43"/></g>`;

const pecas = [
  { arq:'avatar-1080.png', w:1080, h:1080, fundo:'#0D1B2A', html:
    `<svg viewBox="0 0 100 100" width="1080" height="1080"><circle cx="50" cy="50" r="50" fill="#0D1B2A"/>
     <g transform="translate(19,18.7) scale(0.62)">${PECA('#E9A13B','#0D1B2A')}</g></svg>` },

  { arq:'simbolo-ambar-1024.png', w:1024, h:1024, fundo:'transparent', html:
    `<svg viewBox="20 10 60 85" width="1024" height="1024">
     <ellipse cx="50" cy="90" rx="19" ry="4.4" fill="#E9A13B" opacity=".28"/>${PECA('#E9A13B','#0D1B2A')}</svg>` },

  { arq:'assinatura-horizontal.png', w:1800, h:520, fundo:'transparent', html:
    `<div style="display:flex;align-items:center;gap:44px;height:520px;padding:0 40px">
      <svg viewBox="20 10 60 85" width="230" height="326" style="flex:none">
        <ellipse cx="50" cy="90" rx="19" ry="4.4" fill="#E9A13B" opacity=".28"/>${PECA('#E9A13B','#0D1B2A')}</svg>
      <div>
        <div style="font-family:Fraunces;font-weight:700;font-size:130px;letter-spacing:.01em;color:#0D1B2A;line-height:1">MAPA DA PENA</div>
        <div style="border-top:6px dashed rgba(13,27,42,.34);margin:26px 0 20px"></div>
        <div style="font-family:DMMono;font-weight:500;font-size:35px;letter-spacing:.16em;color:#3D4B58">EXECUÇÃO PENAL EXPLICADA PARA FAMÍLIAS</div>
      </div></div>` },

  { arq:'capa-modelo-1080x1350.png', w:1080, h:1350, fundo:'#0D1B2A', html:
    `<div style="width:1080px;height:1350px;background:#0D1B2A;color:#EDE7DA;position:relative;padding:80px 80px 100px;display:flex;flex-direction:column;overflow:hidden">
       <div style="font-family:DMMono;font-weight:500;font-size:34px;letter-spacing:.14em;color:#E9A13B">CASA 04</div>

       <!-- zona da trilha: altura fixa em toda capa, e a linha sangra ate as bordas -->
       <div style="height:290px;position:relative;flex:none">
         <div style="position:absolute;left:-80px;right:-80px;bottom:0;border-top:6px dashed rgba(237,231,218,.30)"></div>
         <svg viewBox="22 12 56 74" width="70" height="92" style="position:absolute;bottom:0;left:22%;transform:translateX(-50%)">${PECA('#E9A13B','#0D1B2A')}</svg>
       </div>

       <div style="font-family:Fraunces;font-weight:700;font-size:104px;line-height:1.1;letter-spacing:-.015em;margin-top:64px">Remição: como o estudo encurta a pena</div>

       <div style="font-family:Instrument;font-weight:400;font-size:42px;line-height:1.45;color:rgba(237,231,218,.72);margin-top:44px;max-width:820px">O que conta, quanto desconta e qual documento a família precisa pedir.</div>

       <div style="margin-top:auto;display:flex;justify-content:space-between;align-items:baseline;gap:24px;font-family:DMMono;font-weight:500;font-size:27px;letter-spacing:.05em;color:rgba(237,231,218,.68)">
         <span>LEP art. 126 · atual. 08/2026</span><span>@mapadapena</span>
       </div>
     </div>` },
];

const b = await chromium.launch();
for (const p of pecas) {
  const ctx = await b.newContext({ viewport:{width:p.w, height:p.h}, deviceScaleFactor:1 });
  const page = await ctx.newPage();
  await page.setContent(`<style>${fontes}body{background:${p.fundo};width:${p.w}px;height:${p.h}px;overflow:hidden}</style>${p.html}`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  await page.screenshot({ path:p.arq, omitBackground:p.fundo === 'transparent' });
  console.log('gerado:', p.arq, `${p.w}x${p.h}`);
  await ctx.close();
}
await b.close();
