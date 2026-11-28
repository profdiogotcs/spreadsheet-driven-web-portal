# Modelo de catálogo

Aba Recursos: todos os cabeçalhos do CSV são obrigatórios e únicos (a ordem é flexível). Os valores opcionais podem ficar vazios.
- ID: chave estável alfanumérica, hífen ou sublinhado, 1–150 caracteres; duplicidades são excluídas, mesmo se uma linha for rascunho.
- Título, Link (HTTPS), Tipo e Status: obrigatórios. Tipos livres, por exemplo Pasta, PDF, Documento, Planilha, Apresentação, Site, Vídeo, Álbum. Álbum exige URL de pasta Drive.
- Status: somente Publicado é exibido. Rascunho, Em revisão e Arquivado não aparecem.
- ID pai: ID de outro registro; hierarquia lógica. Pai ausente ou ciclo: registro exibido na raiz. Categoria, subcategoria, ano e período podem ser herdados de ascendentes publicados.
- Ano: quatro dígitos. Data inicial/final: AAAA-MM-DD ou DD/MM/AAAA. Datas inválidas ignoradas.
- ID capa: ID de fotografia Drive, apenas em Álbum. Precisa estar na pasta ou descendente cuja cadeia física e registros publicados e públicos correspondam. Miniatura JPEG, PNG, WebP ou GIF de até 750000 bytes; caso indisponível, texto substituto.
- Ordem: número crescente; Destaque: Sim tem prioridade. Depois, data/ano decrescente e título.
- Observações internas: nunca retornadas ao cliente.

Configurações: chaves titulo, subtitulo, rodape, cor_primaria, cor_secundaria, cor_fundo, logo_id. Cores #RRGGBB; logo_id opcional é ID de imagem pública de leitor, com miniatura dentro do limite. Não inclui marcas de terceiros.

Para publicar novos álbuns ou documentos, inserir registro, verificar permissão do destino e direitos de divulgação e mudar status. Atualizar a página.
