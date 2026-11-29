# Spreadsheet-Driven Web Portal

Framework inicial de portais web orientados por planilhas, derivado da arquitetura de uma galeria fotográfica. **v0.2.0 — experimental, ainda não homologada em implantação real.**

Google Sheets atua como CMS; Google Apps Script como servidor; Drive e sites HTTPS como repositórios de recursos. HTML/CSS/JavaScript oferecem uma interface responsiva. Uma instância por catálogo, sem dependências pagas obrigatórias.

## Funcionalidades
- Arquivos, pastas, álbuns fotográficos e links HTTPS externos.
- Pesquisa sem distinção de acentos, filtros combinados por tipo, categoria, subcategoria e ano, navegação por ID pai, destaque e ordenação.
- Nome, subtítulo, rodapé, cores e logo opcional configuráveis na planilha.
- Atualização de conteúdo por planilha, sem reimplantar o código.
- Catálogo administrativo privado: somente registros publicados e elegíveis são retornados. Sem envio de observações internas ou de originais de imagens.

## Instalação manual
1. Crie uma planilha privada. Crie as abas **Recursos** e **Configurações**, copiando os cabeçalhos e dados de exemplo dos CSV em [templates/](templates/). Importe como CSV separado por vírgula; use datas ISO (AAAA-MM-DD) ou DD/MM/AAAA.
2. Crie um projeto Apps Script independente. Copie os cinco arquivos de [src/](src/) para o editor: Code.gs, Index.html, Styles.html, Scripts.html e appsscript.json (habilite o manifesto nas configurações).
3. Nas configurações do projeto, em **Propriedades do script**, crie `CATALOG_ID` com o ID da planilha (não o URL inteiro). Nunca publique essa configuração.
4. Faça uma primeira implantação como app da Web, executar como proprietário, acesso somente ao proprietário. Autorize os escopos solicitados. A leitura via SpreadsheetApp.openById utiliza o escopo de planilhas amplo já necessário na implementação original; o código não grava dados.
5. Abra o URL /exec, teste rascunhos, filtros, links, capas, despublicação. Depois de homologar, edite a implantação existente e selecione acesso anônimo apenas se a política da conta permitir e houver autorização de divulgação. Teste em janela anônima.
6. Para novas instâncias, repita com outra planilha e outro projeto. Mantenha o URL original ao atualizar versões.

## PWA (opcional)
A interface instalável pode ser hospedada no GitHub Pages, sem substituir o frontend original. Consulte [guia PWA](docs/pwa.md). A demonstração usa dados fictícios; a API pública exige habilitação explícita, e nunca deve ser usada para catálogos restritos.

## Administração
Consulte [modelo do catálogo](docs/catalogo.md) e [segurança e limitações](docs/seguranca.md). Não use esta aplicação como controle de acesso a material confidencial.

## Testes
Execute `node --test tests/*.test.cjs` na raiz do repositório. Os testes são simulados, não substituem validação real no Google Apps Script.

## Licença
Consulte LICENSE. Marcas, dados e materiais de terceiros não são distribuídos neste repositório.
