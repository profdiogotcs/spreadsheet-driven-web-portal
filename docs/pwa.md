# PWA com GitHub Pages — v0.2.0 experimental

Duas modalidades coexistem: Apps Script com HTMLService (original) ou frontend estático em GitHub Pages e API JSON do Apps Script. O portal original continua funcionando sem a API pública. A PWA permite instalação, ícones e interface standalone. Somente a estrutura estática é armazenada pelo service worker; consultar recursos reais exige internet. Não há notificações push nem acesso offline às fotos ou documentos.

## 1. Publicar a demonstração
- No GitHub, Settings → Pages → Build and deployment → Deploy from a branch → main → /docs → Save.
- Abra o endereço mostrado pelo GitHub Pages (normalmente https://<usuário>.github.io/<repositório>/).
- O modo demo usa exclusivamente três registros fictícios de example.org, sem planilha.
- No Android/Chrome use Instalar aplicativo, quando disponível, ou o menu; no iPhone/Safari, Compartilhar → Adicionar à Tela de Início, com Abrir como App da Web quando disponível.

## 2. Conectar um catálogo público
1. Instale a versão do framework em projeto Apps Script e configure CATALOG_ID conforme README; mantenha a planilha privada.
2. Teste no modo Apps Script original. Somente após autorização explícita de divulgação, configure PUBLIC_API_ENABLED = true nas propriedades do script e implante como proprietário, permitindo acesso anônimo. API opt-in; não use em agendas de pessoal ou catálogos restritos.
3. Abra /exec?api=catalog em janela anônima. Espere JSON { "ok": true, "data": { "settings": ..., "resources": [...] } }. API media recebe apenas ID lógico do álbum.
4. Copie docs/config.js e altere mode para 'live' e apiUrl para o URL HTTPS /exec dessa instância. Não coloque credenciais, tokens ou ID da planilha no GitHub. O URL /exec será público. Faça commit. Aguarde publicação.
5. Teste no navegador do Pages com DevTools Network: requisição GET simples, sem credenciais, segue redirecionamento do ContentService para script.googleusercontent.com. CORS é controlado pelo Google; se a resposta for bloqueada, a PWA sinaliza indisponibilidade. Não use no-cors, JSONP ou proxy aberto. Se necessário, avaliar proxy dedicado e controlado em etapa posterior.
6. Valide busca, filtros, hierarquia, capas, despublicação, atualização por planilha, erros de rede e instalação Android/iOS antes de divulgar. Nenhum acesso privado deve passar por esta API.

## 3. Personalizar e manter
- docs/manifest.webmanifest: nome e short_name exibidos na instalação, cores e ícones. Substitua docs/icons/icon-192.png e icon-512.png por PNG próprios (192 e 512 px), com margem segura para máscara. A identidade da interface vem de Configurações no catálogo. O nome e ícone instalados não mudam automaticamente pela planilha.
- Uma instância por repositório/fork ou diretório isolado. Mantenha URLs relativas e escopo do manifest e service worker. Incremente CACHE em docs/sw.js a cada mudança de versão. Reabra a PWA para receber atualizações. O cache da estrutura não contém o catálogo.
- Para reverter, use mode: 'demo' ou desative PUBLIC_API_ENABLED nas propriedades do Apps Script. Despublicar registros não revoga permissões do Drive.
- GitHub Pages serve conteúdo público, e as APIs de administração de Pages não estão disponíveis no conector usado para publicar o código. A ativação de Pages é realizada pelo mantenedor nas configurações do repositório.

## Referências
- https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
- https://developers.google.com/apps-script/guides/content
- https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable
