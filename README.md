# Loja Dois Irmãos – Casa & Obra

Site e sistema de estoque da Loja Dois Irmãos, loja de materiais de construção em Alvinópolis-MG.

**Site:** https://lojadoisirmaos.onrender.com

**Vídeo da apresentação final:** https://youtu.be/D8wm_jPEo0Y

> O site fica no plano gratuito do Render e "dorme" sem visitas. A primeira abertura pode levar até 50 segundos.

Trabalho de Sistemas Web I – UFOP / ICEA · Prof. Fernando Bernardes de Oliveira
Alunos: Kaiky Linhares (24.1.8154) e Letícia Ferreira Silva (24.2.8067)

## Acesso para teste

Clique em **Área do funcionário**, no topo do site, e entre com:

| Perfil | Usuário | Senha |
|---|---|---|
| Gerente | `Teste` | `teste123` |
| Atendente | `teste2` | `123teste` |

O gerente tem acesso a tudo. O atendente não cadastra produtos, não muda preços, não aprova devoluções, não faz conferência e não gerencia funcionários.

## Funcionalidades

**Site para clientes**
- Catálogo com busca, filtros e disponibilidade em tempo real
- Página de cada produto com especificações e o quadro "Não confunda" (compara produtos parecidos)
- Lista de orçamento enviada pelo WhatsApp, com nome e CPF registrados para a loja

**Painel dos funcionários**
- Entradas, saídas, devoluções (com aprovação do gerente) e conferência de estoque
- Histórico de todas as movimentações
- Orçamentos com validade, renovação, impressão e conversão em venda
- Cadastro de produtos e de funcionários, com perfis de atendente e gerente

**Regras principais:** o saldo nunca fica negativo, o orçamento não aceita item sem estoque, o preço fica guardado no dia da emissão e toda mudança de estoque aparece na hora em todas as telas abertas.

## Tecnologias

HTML, CSS e JavaScript puro · Node.js com Express · PostgreSQL (Neon) · tempo real com `LISTEN/NOTIFY` e Server-Sent Events · hospedagem no Render

## Como rodar no computador

Requisitos: [Node.js](https://nodejs.org/) 22.9+ e um banco PostgreSQL (o [Neon](https://neon.tech) é gratuito).

```bash
git clone https://github.com/KaikyL7/lojaDoisIrmaos.git
cd lojaDoisIrmaos
npm install
```

Copie `.env.example` para `.env` e cole o endereço do banco em `DATABASE_URL`. Depois:

```bash
npm run setup   # cria as tabelas e os dados de exemplo
npm start       # abre em http://localhost:3000
```

Num banco novo, o `npm run setup` cria os usuários `gerente` / `gerente123` e `atendente` / `atendente123`.

## Estrutura

```
server.js        servidor Express
database/        schema.sql (tabelas e gatilhos) e seed.sql (dados de exemplo)
src/             banco, login, regras de estoque e rotas da API
public/          páginas do site e do painel, CSS, JavaScript e imagens
```

## Documentos do trabalho
Vídeo da apresentação final do projeto.
[Apresentação – Projeto Loja Dois Irmãos (YouTube)](https://youtu.be/D8wm_jPEo0Y)

PDF do Relatório UX, com testes realizados individualmente por diferentes perfis de usuários da aplicação. 
[Relatório UX.pdf](https://github.com/user-attachments/files/35725696/Relatorio.UX.pdf)

PDF com os objetivos do sistema, requisitos funcionais, requisitos não funcionais e regras de negócio.
[Etapa 3 Sist.Web I.pdf](https://github.com/user-attachments/files/36174762/Etapa.3.Sist.Web.I.pdf)

PDF com o Pitch da apresentação.
[Projeto loja dois irmãos - Casa  Obra.pdf](https://github.com/user-attachments/files/36174998/Projeto.loja.dois.irmaos.-.Casa.Obra.2.pdf)


