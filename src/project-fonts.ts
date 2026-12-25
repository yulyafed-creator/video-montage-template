import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
// Local fonts make preview and export independent of installed system fonts.
if (typeof document !== 'undefined') {
 const handle=delayRender('Loading project Inter fonts');
 Promise.all([
  new FontFace('Jost',`url(${staticFile('fonts/jost-cyrillic-500-normal.woff2')})`,{weight:'500',style:'normal',unicodeRange:'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116'}),
  new FontFace('Jost',`url(${staticFile('fonts/jost-latin-500-normal.woff2')})`,{weight:'500',style:'normal',unicodeRange:'U+0000-00FF,U+2000-206F'}),
  new FontFace('Cormorant',`url(${staticFile('fonts/cormorant-cyrillic-500-italic.woff2')})`,{weight:'500',style:'italic',unicodeRange:'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116'}),
  new FontFace('Cormorant',`url(${staticFile('fonts/cormorant-latin-500-italic.woff2')})`,{weight:'500',style:'italic',unicodeRange:'U+0000-00FF,U+2000-206F'}),
  new FontFace('Great Vibes',`url(${staticFile('fonts/great-vibes-cyrillic-400-normal.woff2')})`,{weight:'400',unicodeRange:'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116'}),
  new FontFace('Great Vibes',`url(${staticFile('fonts/great-vibes-latin-400-normal.woff2')})`,{weight:'400',unicodeRange:'U+0000-00FF,U+2000-206F'}),
  new FontFace('Cormorant',`url(${staticFile('fonts/cormorant-cyrillic-500-normal.woff2')})`,{weight:'500',unicodeRange:'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116'}),
  new FontFace('Cormorant',`url(${staticFile('fonts/cormorant-latin-500-normal.woff2')})`,{weight:'500',unicodeRange:'U+0000-00FF,U+2000-206F'}),
  new FontFace('Inter',`url(${staticFile('fonts/Inter-Regular.ttf')})`,{weight:'400'}),
  new FontFace('Inter',`url(${staticFile('fonts/Inter-SemiBold.ttf')})`,{weight:'600'}),
  // Жирный 700 — субтитры и хук в стиле автора (@fontsource/inter 5.1.0, SIL OFL, public/fonts/Inter-OFL.txt).
  new FontFace('Inter',`url(${staticFile('fonts/inter-latin-700-normal.woff2')})`,{weight:'700',unicodeRange:'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+2074,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'}),
  new FontFace('Inter',`url(${staticFile('fonts/inter-cyrillic-700-normal.woff2')})`,{weight:'700',unicodeRange:'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116'}),
  // Playfair Display 400 и курсив — заголовок-хук (@fontsource/playfair-display 5.1.0, SIL OFL, public/fonts/PlayfairDisplay-OFL.txt).
  new FontFace('HookSerif',`url(${staticFile('fonts/playfair-display-latin-400-normal.woff2')})`,{weight:'400',style:'normal',unicodeRange:'U+0000-00FF,U+2000-206F'}),
  new FontFace('HookSerif',`url(${staticFile('fonts/playfair-display-cyrillic-400-normal.woff2')})`,{weight:'400',style:'normal',unicodeRange:'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116'}),
  new FontFace('HookSerif',`url(${staticFile('fonts/playfair-display-latin-400-italic.woff2')})`,{weight:'400',style:'italic',unicodeRange:'U+0000-00FF,U+2000-206F'}),
  new FontFace('HookSerif',`url(${staticFile('fonts/playfair-display-cyrillic-400-italic.woff2')})`,{weight:'400',style:'italic',unicodeRange:'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116'}),
  // Montserrat Bold 700 — субтитры и хук в манере роликов автора (github.com/JulietaUla/Montserrat, SIL OFL, public/fonts/Montserrat-OFL.txt).
  // Полный TTF: woff2-подмножества с unicodeRange в рендере не применялись.
  new FontFace('Montserrat',`url(${staticFile('fonts/Montserrat-Bold.ttf')})`,{weight:'700'}),
 ].map(async font=>{const loaded=await font.load();document.fonts.add(loaded);})).then(()=>continueRender(handle)).catch(cancelRender);
}
