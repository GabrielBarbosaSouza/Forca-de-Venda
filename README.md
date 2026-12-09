# Força de Venda

Ecossistema para **gestão de pedidos de venda e cadastro de clientes/fornecedores** integrado ao **Firebird**, composto por:

- **Versão Desktop (`ForcaVenda.exe`):** aplicação nativa em **Delphi (VCL)** para operação em estações Windows, em base local ou servidor remoto via `config.ini`.
- **Versão Mobile / Web (`ForcaVenda` Mobile):** aplicação web responsiva desenvolvida em **Python (Flask)** com identidade visual da **Ampla Informática** (`#FF6A00` e `#444444`), permitindo lançar pedidos e gerenciar cadastros a partir de dispositivos móveis e navegadores.

Desenvolvido na **Ampla Informática**.

![Delphi](https://img.shields.io/badge/Delphi-13%20VCL-E62431?style=flat&logo=delphi&logoColor=white)
![Python](https://img.shields.io/badge/Python-Flask-3776AB?style=flat&logo=python&logoColor=white)
![Firebird](https://img.shields.io/badge/Firebird-3.0-F58220?style=flat&logo=firebird&logoColor=white)
![FireDAC](https://img.shields.io/badge/Acesso%20a%20Dados-FireDAC-1E56A0?style=flat)
![Windows](https://img.shields.io/badge/Plataforma-Windows%20%7C%20Mobile%20Web-0078D6?style=flat&logo=windows&logoColor=white)

---

## Sumário

- [Funcionalidades](#funcionalidades)
  - [Desktop (Delphi VCL)](#desktop-delphi-vcl)
  - [Mobile / Web (Python + Flask)](#mobile--web-python--flask)
- [Tecnologias](#tecnologias)
- [Como o sistema funciona](#como-o-sistema-funciona)
- [Estrutura de distribuição e projeto](#estrutura-de-distribuição-e-projeto)
- [Configuração (`config.ini` e ambiente)](#configuração-configini-e-ambiente)
- [Banco de dados](#banco-de-dados)
- [Rodando no seu computador](#rodando-no-seu-computador)
- [Segurança](#segurança)

---

## Funcionalidades

### Desktop (Delphi VCL)

#### Pedido de Venda
- Navegação por grupos de produtos e consulta de itens ativos no catálogo.
- Adição, remoção, ajuste de quantidade e reordenação sequencial automática dos itens do pedido.
- Cálculo dinâmico do valor total em tempo real.
- Fluxo completo para **Novo**, **Salvar** (inclusão e edição), **Pesquisar** (via modal de consulta), **Cancelar** e **Excluir** pedidos com controle transacional.
- Carregamento dinâmico dos seletores (**Empresa**, **Usuário**, **Vendedor**, **Forma de Recebimento** e **Status**) a partir do banco, com valores padrão de contingência.

#### Cadastro de Clientes / Fornecedores
- Suporte a **Pessoa Física** e **Pessoa Jurídica** com aplicação automática de máscara de CPF/CNPJ.
- Validações obrigatórias antes de persistir no banco (documentos, endereço, contatos e validação numérica do **Código IBGE**).
- Tratamento dedicado para a opção *"Não possui e-mail"* (`np` destacado visualmente).
- Consulta em grade (`TDBGrid`) com carregamento rápido do registro no formulário para edição ou exclusão.

#### Interface e Experiência do Usuário (Desktop)
- Menu lateral com animação de hover e alternância fluida entre módulos via `TCardPanel`.
- Suporte à rolagem com a roda do mouse (`OnMouseWheel`) tanto na lista de grupos quanto nas grades de dados.
- Diálogos de erro e validação padronizados com título e ícone da aplicação (`Força de Venda - Erro`).

### Mobile / Web (Python + Flask)

#### Login e Autenticação
- Tela de acesso com normalização automática do campo de **Usuário** em letras maiúsculas.
- Alerta visual abaixo do campo de **Senha** indicando quando o **Caps Lock** está ativado.

#### Pedido de Venda (Mobile / Web)
- Seleção de **CFOP** restrita aos CFOPs cadastrados e ativos no sistema, evitando digitação de códigos inválidos.
- Filtro de produtos por grupo e busca rápida por código ou descrição.
- Digitação direta da quantidade dos itens (com suporte a valores decimais de até 2 casas) além dos botões de incremento/decremento.
- Campos de **Desconto** e **Acréscimo** com recálculo bidirecional entre valor (`R$`) e percentual (`%`), atualizando o total líquido.
- Interface para **múltiplas formas de pagamento** na mesma venda (ex.: dinheiro, Pix, cartão e boleto/prazo) com conferência de diferença em relação ao total do pedido.
- Modais de seleção de clientes (`CPAFOR`), consulta de pedidos salvos (`MOVDOC`) e revisão antes da gravação.

#### Cadastro de Clientes / Fornecedores (Mobile / Web)
- Consulta automática por **CNPJ** (preenchendo razão social, nome fantasia e endereço quando disponível) e consulta por **CEP** (preenchendo logradouro, bairro, cidade, UF e código IBGE).
- Suporte a **Cadastro Incompleto** (exigindo apenas Nome / Razão Social quando selecionado).
- Limite máximo de 60 caracteres para **Nome / Razão Social** e **Nome Fantasia** na interface.
- Campos de **Telefone** e **WhatsApp** integrando o DDD diretamente no número (sem campo de DDD separado).
- Verificação de **CPF/CNPJ duplicado** com aviso e opção de carregar o cadastro existente para edição.
- Padronização automática em **maiúsculas** nos campos de texto (exceto e-mails), trava de coerência entre **Pessoa Tipo** e documento, limitação de caracteres nos e-mails e validação de CPF, CNPJ e endereços de e-mail.

---

## Tecnologias

| Camada / Recurso | Desktop | Mobile / Web |
| :--- | :--- | :--- |
| **Linguagem & Backend** | Object Pascal / Delphi 13 (VCL) | Python + Flask |
| **Frontend / UI** | Formulários VCL (`TCardPanel`, `TDBGrid`) | HTML5, CSS/Tailwind e JavaScript (`routes/`, `templates/`, `static/`) |
| **Acesso a Dados** | FireDAC (`TFDConnection`, `TFDQuery`, `TFDMemTable`) | Conexão direta ao Firebird via Python (`database.py`) |
| **Banco de Dados** | Firebird 3.0 (SQL Dialect 1 / Charset WIN1252) | Firebird 3.0 (mesma base compartilhada) |
| **Configuração** | Arquivo externo `config.ini` | Configuração de conexão e rotas Flask |

---

## Como o sistema funciona

1. **Conexão com o banco:** o módulo Desktop lê `config.ini` e conecta ao Firebird via `fbclient.dll` com FireDAC; o módulo Mobile/Web expõe rotas HTTP em Flask conectadas à mesma base Firebird.
2. **Integridade transacional:** operações de gravação, edição, cancelamento e exclusão de pedidos controlam cabeçalho (`MOVDOC`) e itens (`MOVITEM`) de forma consistente.
3. **Compartilhamento de dados:** clientes/fornecedores (`CPAFOR`), produtos, grupos e pedidos (`MOVDOC` / `MOVITEM`) residem na mesma base Firebird, permitindo operação integrada entre equipe interna e vendas externas.

---

## Estrutura de distribuição e projeto

### Desktop (`FORCAVENDA/`)

```text
FORCAVENDA/
├── ForcaVenda.exe      # Executável principal da aplicação desktop
├── fbclient.dll        # Biblioteca cliente do Firebird (mesma arquitetura do .exe)
└── config.ini          # Parâmetros de conexão com o banco e padrões do pedido
```

### Mobile / Web (`ForcaVenda/mobile/`)

```text
ForcaVenda/mobile/
├── routes/             # Rotas da aplicação Flask (pedidos, clientes, auth, etc.)
├── templates/          # Páginas HTML (login.html, pedidos.html, clientes.html)
└── static/
    ├── css/            # Estilos (ex.: login.css)
    ├── js/             # Scripts (pedidos.js, clientes.js)
    └── img/            # Assets visuais (logo.ico, logo-ampla.png, cart.png, customer.png)
```

---

## Configuração (`config.ini` e ambiente)

Para a aplicação desktop, crie ou edite o arquivo `config.ini` na pasta do executável seguindo o modelo abaixo:

```ini
[DBConfig]
Banco=SEU_SERVIDOR_OU_IP/3052:C:\CAMINHO\DO\BANCO\BASE_DADOS.FDB
VendorLib=fbclient.dll
SQLDialect=1
Charset=WIN1252
UsuarioBanco=SEU_USUARIO
SenhaBanco=SUA_SENHA

[Pedido]
Empresa=1
Usuario=1
```

Para a aplicação mobile/web em Flask, configure os parâmetros de conexão com o Firebird no módulo de banco de dados (`database.py` / variáveis de ambiente) e execute o servidor Flask apontando para a base desejada.

---

## Banco de dados

A aplicação integra-se às seguintes tabelas principais da estrutura Firebird:

- `CPAFOR` — Cadastro de clientes e fornecedores.
- `MOVDOC` — Cabeçalho dos pedidos e movimentações de venda.
- `MOVITEM` — Itens vinculados a cada pedido (`ITEMCHAVE` -> `MOVCHAVE`).
- `MOV_PAGTO` — Movimentações de pagamento vinculadas ao pedido (quando aplicável ao fluxo financeiro).
- `CONDPAGTO` e `CFOP` — Condições de pagamento e códigos fiscais de operação.
- `PRODUTOS` e `GRUPOPROD` — Catálogo e agrupamento de produtos ativos.
- `FUNCIONARIO` — Relação de vendedores disponíveis para seleção no pedido.

---

## Rodando no seu computador

### Desktop (Delphi)

1. Clone este repositório:
   ```bash
   git clone https://github.com/SEU_USUARIO/forca-de-venda.git
   ```
2. Abra o projeto no **Delphi IDE**.
3. Verifique a disponibilidade da `fbclient.dll` no diretório de saída (`Win32\Debug` ou `Win32\Release`).
4. Configure o `config.ini` apontando para uma base Firebird local ou remota de testes.
5. Compile e execute o projeto (`F9` ou `Shift + F9`).

### Mobile / Web (Flask)

1. Acesse a pasta do projeto web/mobile e crie/ative o ambiente virtual Python (`venv`).
2. Instale as dependências do projeto Flask e do driver Firebird.
3. Configure os dados de conexão com a base `.FDB` e inicie a aplicação Flask.
4. Acesse pelo navegador (desktop ou dispositivo móvel) na porta configurada.

---

## Segurança

- **Não versione credenciais reais:** mantenha o `config.ini` de produção e arquivos com senhas/tokens fora do Git (via `.gitignore`) e deixe apenas exemplos com valores fictícios no repositório.
- **Não envie arquivos `.FDB` com dados reais:** bases de dados de clientes nunca devem ser publicadas em repositórios públicos.
- **Acesso remoto restrito:** em ambientes acessíveis pela rede externa ou internet (como o acesso mobile), evite utilizar `SYSDBA` diretamente; utilize usuários com permissões restritas (`GRANT`), proteja as rotas com autenticação (`@login_obrigatorio`) e use HTTPS em produção.