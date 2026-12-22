# VT Vídeos

Duas funções:

- **Animar imagem:** você envia uma imagem e um prompt, e a API do Runway (modelo `gen4.5`) gera um vídeo de 5 ou 10 segundos.
- **Pessoa falando:** um avatar do HeyGen fala o texto que você escrever.

## Rodar

Precisa do Node.js 18 ou mais novo. Não há dependências para instalar.

```bash
cd video-ai
MOCK=1 node server.js                       # modo teste, sem chave (vídeo de exemplo)
RUNWAYML_API_SECRET=sua_chave node server.js   # animar imagem (cobrado pelo Runway)
HEYGEN_API_KEY=sua_chave node server.js        # pessoa falando (cobrado pelo HeyGen)
```

Abra http://127.0.0.1:3000.

- Use as duas chaves juntas se quiser as duas funções. O link do vídeo do Runway expira: baixe logo.
- A chave fica só no servidor. Não coloque a chave no código nem no GitHub.
- Os IDs de avatar e de voz vêm da sua conta do HeyGen.
- Para vídeo vertical ou outros campos: `HEYGEN_EXTRA_JSON='{...}'` com os nomes da documentação do HeyGen.
- O GitHub Pages não roda este servidor. Para acessar de fora, hospede em um serviço que rode Node e proteja o acesso com senha: cada vídeo gera cobrança na sua conta.

## Estado

Só o modo teste foi testado. Os campos do Runway foram conferidos no SDK oficial (`@runwayml/sdk` 4.32.0); a integração com o HeyGen (`/v3/videos`) não foi conferida na documentação.

## Uso responsável

Use avatares do próprio serviço ou de pessoas que autorizaram o uso da imagem e da voz. Não imite ninguém sem permissão.
