# Segurança e limites da v0.2.0

- A planilha permanece privada; o servidor lê em nome do proprietário. Só compartilhe a edição com administradores confiáveis. Nenhum endpoint aceita ID de planilha arbitrário ou grava dados.
- Links Google Drive e Google Docs reconhecidos são verificados como públicos para leitor (ANYONE ou ANYONE_WITH_LINK e VIEW); objetos privados, lixeira, links não reconhecidos nesses domínios e erros são excluídos. Links de outros hosts HTTPS são redirecionamentos no navegador, não são buscados pelo servidor nem têm permissões verificadas automaticamente. Links podem exigir login ou ficar indisponíveis; administrador deve validar destino. URLs internacionais devem ser codificadas. Não use links de redirecionamento para conteúdo confidencial.
- Capas de álbuns exigem cadeia física e lógica publicada e pública. Logo requer imagem pública. Não há entrega de originais. Não use imagens de pessoas sem autorização.
- Despublicar retira o registro na próxima leitura; não revoga compartilhamento no Drive nem apaga conteúdo já carregado.
- Contagem de fotos é direta, não agregada; limite de 500 arquivos por álbum. Miniaturas são carregadas sob demanda, com concorrência 2 e cache somente na página. Catálogo é revalidado para cada chamada de mídia: adequado a acervos modestos; grandes acervos precisam de paginação e orçamento de cotas.
- Sem login próprio, controle por usuário, descoberta automática de arquivos, edição web de metadados, ou visualizador interno de documentos. Arquivos são abertos no destino.
- Testar em conta real, inclusive permissões herdadas/Drive compartilhado, chaves de recurso, URLs de formulários publicados (podem exigir adaptação), acesso anônimo, dispositivos móveis e latência antes do uso público.

- PWA: API JSON desativada por padrão. Habilite somente para conteúdo público autorizado; não é um mecanismo de autenticação. GitHub Pages é público. Service worker armazena apenas arquivos estáticos explicitamente permitidos, nunca respostas da API. Sem modo offline para catálogo real. Verifique CORS, quotas e acesso anônimo antes de publicar.
