# Dados das escolas e das listas

- `escolas.csv`: uma escola por linha, separada por `;`. A coluna `fonte` é obrigatória.
  As municipais vêm do site da Secretaria (as UMEIs, de uma relação de 2021), as estaduais e federais de uma relação da prefeitura de dezembro de 2025, e as demais particulares do Censo Escolar 2024 do INEP.
- `listas/<ano letivo>/<escola>.txt`: as listas transcritas do documento oficial.

Regra do projeto: só entra o que está no documento oficial. Nada é completado de memória.

## Formato das listas

```
# escola: slug-da-escola            (igual ao de escolas.csv)
# conferido: 2026-12-22             (dia em que alguém abriu o documento oficial)
# base: https://...                 (opcional, prefixo dos links abaixo)
# nota: ...                         (opcional, aparece em todas as listas do arquivo)

@ 6-ano | 6º ano | https://link-do-documento | variante | completa ou link
+ observação só desta lista
Matéria | Título | Autor | Editora | Edição | ISBN | Observação
```

Séries: `infantil-1` a `infantil-5`, `1-ano` a `9-ano`, `1-serie` a `3-serie`.

Sem o último campo, a lista é `parcial`: o site avisa que há itens que não foram transcritos. `link` é para documento sem livros ou ainda não transcrito e não aceita itens.

Depois de editar, rode `npm run seed`. O comando recusa lista sem link, sem data de conferência ou de escola desconhecida. ISBN com dígito errado não é gravado: o número impresso vai para a observação do livro.

Por padrão, o SQL gerado não mexe em escola ou lista que já existe no banco, para não apagar edições feitas no painel. Use `npm run seed -- --substituir` quando quiser que os arquivos prevaleçam.
