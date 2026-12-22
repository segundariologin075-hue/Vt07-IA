# VT Vídeos

Gera vídeos curtos de uma pessoa (avatar) falando o texto que você escrever, usando a API do HeyGen.

## Rodar

Precisa do Node.js 18 ou mais novo. Não há dependências para instalar.

```bash
cd video-ai
MOCK=1 node server.js                       # modo teste, sem chave (vídeo de exemplo)
HEYGEN_API_KEY=sua_chave node server.js     # vídeo real (cobrado pelo HeyGen)
```

Abra http://127.0.0.1:3000.

- A chave fica só no servidor. Não coloque a chave no código nem no GitHub.
- Os IDs de avatar e de voz vêm da sua conta do HeyGen.
- Para vídeo vertical ou outros campos: `HEYGEN_EXTRA_JSON='{...}'` com os nomes da documentação do HeyGen.
- O GitHub Pages não roda este servidor. Para acessar de fora, hospede em um serviço que rode Node e proteja o acesso com senha: cada vídeo gera cobrança na sua conta.

## Estado

A integração com o HeyGen (`/v3/videos`) ainda não foi testada com a API real. Só o modo teste foi testado.

## Uso responsável

Use avatares do próprio serviço ou de pessoas que autorizaram o uso da imagem e da voz. Não imite ninguém sem permissão.
