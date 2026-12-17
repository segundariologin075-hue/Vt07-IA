# VT SENSI

Chat gerador de sensibilidade para Free Fire: você digita o modelo do celular e recebe a sensi de cada mira, o DPI sugerido e o tamanho do botão de tiro. Os valores são estimativas por regras, não números oficiais da Garena.

## Usar como aplicativo (PWA)

O app é instalável e funciona offline depois da primeira visita.

1. Hospede esta pasta em qualquer site HTTPS (por exemplo, GitHub Pages: Settings → Pages → branch `main`, pasta `/ (root)`).
2. Abra o endereço no celular.
3. Android (Chrome): menu ⋮ → **Instalar app** / **Adicionar à tela inicial**.
   iPhone (Safari): botão de compartilhar → **Adicionar à Tela de Início**.

Para gerar um APK a partir do site publicado, use o [PWABuilder](https://www.pwabuilder.com/).

## Arquivos

- `index.html`: o app (página única).
- `manifest.webmanifest`, `sw.js`, `icon-*.png`: instalação e modo offline.
- `vt-sensi-*.png`: imagens de prévia.
- `vf07ia_v1.html`, `index.html.`: versão anterior (vf07IA).
