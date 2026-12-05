# 07 — Padrão Blindado: CSP Estrito, SRI em CDNs, Zero `innerHTML` e Fallback WebGL

- **Data:** 2026-12-05
- **Projeto de origem:** VL_Tech_Page
- **Categoria:** Segurança & Estabilidade
- **Arquivos de referência:** `vercel.json`, `index.html`, `js/boot-flag.js`, `js/sound.js`, `js/loader.js`, `js/footer.js`, `js/tech-hero-3d.js`, `js/automacao-robot-3d.js`, `js/why-choose-wall.js`, `js/responsive-showcase.js`

---

## O que foi feito

1. **HTTP Security Headers & CSP Estrito no `vercel.json`:**
   - Adicionados `Content-Security-Policy` (sem `'unsafe-inline'` nem `'unsafe-eval'` em `script-src`), `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` e `Cross-Origin-Opener-Policy`.
   - O micro-script síncrono que marca `document.documentElement.classList.add('js')` foi movido do `<head>` inline para `js/boot-flag.js`, permitindo `script-src 'self' https://cdn.jsdelivr.net` estrito.
2. **Subresource Integrity (SRI) em todas as CDNs:**
   - Scripts externos (`Three.js`, `GSAP`, `ScrollTrigger`) carregam com `integrity="sha384-..."`, `crossorigin="anonymous"` e `referrerpolicy="no-referrer"`.
3. **Isolamento de `<iframe>` externo:**
   - Aplicados `sandbox="allow-scripts allow-same-origin"` e `referrerpolicy="no-referrer"` no iframe de preview ao vivo.
4. **Zero `innerHTML` no código JS:**
   - Toda renderização dinâmica no DOM usa `document.createElement`, `textContent` e `replaceChildren`, eliminando superfícies de XSS.
5. **Blindagem de runtime em todos os módulos:**
   - `localStorage` protegido com `try/catch` (`SecurityError` em abas privadas restritas) e `audioCtx.resume().catch(() => {})`.
   - Delegação de eventos sempre valida `e.target instanceof Element` antes de chamar `.closest()`.
   - `WebGLRenderer` encapsulado em `try/catch` + listeners `webglcontextlost`/`webglcontextrestored`.
   - Preloader com disparo único garantido (`emitReadyOnce`) e failsafe de timeout para nunca prender o usuário em `is-loading`.
   - Retomada de loops `rAF` no `visibilitychange` e remoção completa de listeners/timers no `destroy()`.

---

## Por que funcionou bem

- **Zero risco de XSS por template string ou script inline** mesmo mantendo site 100% estático (zero build).
- **Integridade criptográfica garantida** nas bibliotecas de CDN (se a CDN for adulterada, o navegador bloqueia a execução).
- **Zero crashes silenciosos** em Safari privado, dispositivos sem WebGL, links com hash malformado ou troca de aba.
- **Deploy instantâneo na Vercel** já aplicando cabeçalhos nota A+ automaticamente via `vercel.json`.

---

## Como replicar em futuras páginas

1. Copie o bloco `headers` de `vercel.json` ajustando apenas `frame-src` / `font-src` conforme os domínios usados no novo projeto.
2. Nunca coloque `<script>...</script>` inline no `index.html`; use `js/boot-flag.js`.
3. Sempre gere o hash `sha384` de cada CDN antes de publicar:

```powershell
$sha = [System.Security.Cryptography.SHA384]::Create()
$bytes = (Invoke-WebRequest -Uri $url -UseBasicParsing).RawContentStream.ToArray()
"sha384-" + [Convert]::ToBase64String($sha.ComputeHash($bytes))
```

4. Em todos os módulos JS:
   - Prefira `createElement` + `textContent` + `replaceChildren` no lugar de `innerHTML`.
   - Use `e.target instanceof Element ? e.target.closest(...) : null`.
   - Envolva `localStorage`, `history.pushState` e `new THREE.WebGLRenderer(...)` em `try/catch`.

---

## Checklist de aplicação

- [ ] `vercel.json` com CSP sem `'unsafe-inline'` em `script-src`, HSTS, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy` e `Permissions-Policy`.
- [ ] Zero `<script>` inline no `index.html` (`js/boot-flag.js` externo).
- [ ] Todos os `<script src="https://...">` com `integrity="sha384-..."` e `crossorigin="anonymous"`.
- [ ] Todos os `<iframe>` externos com `sandbox` e `referrerpolicy="no-referrer"`.
- [ ] Zero `innerHTML` nos módulos JS; zero números/e-mails placeholder.
- [ ] `localStorage`, WebGL e `AudioContext.resume()` protegidos contra falhas de ambiente.
