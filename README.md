# Força de Venda

Sistema desktop para **gestão de pedidos de venda e cadastro de clientes/fornecedores**, desenvolvido em **Delphi (VCL) + Firebird**.

A aplicação permite lançar pedidos de forma ágil a partir de grupos e catálogos de produtos, validar cadastros comerciais antes da gravação e operar tanto em base local quanto conectada a um servidor remoto via arquivo de configuração externo (`config.ini`). Desenvolvido na **Ampla Informática**.

![Delphi](https://img.shields.io/badge/Delphi-13%20VCL-E62431?style=flat&logo=delphi&logoColor=white)
![Firebird](https://img.shields.io/badge/Firebird-3.0.5-F58220?style=flat&logo=firebird&logoColor=white)
![FireDAC](https://img.shields.io/badge/Acesso%20a%20Dados-FireDAC-1E56A0?style=flat)
![Windows](https://img.shields.io/badge/Plataforma-Windows-0078D6?style=flat&logo=windows&logoColor=white)

---

## Sumário

- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Como o sistema funciona](#como-o-sistema-funciona)
- [Estrutura de distribuição](#estrutura-de-distribuição)
- [Configuração (`config.ini`)](#configuração-configini)
- [Banco de dados](#banco-de-dados)
- [Rodando no seu computador](#rodando-no-seu-computador)
- [Segurança](#segurança)

---

## Funcionalidades

### Pedido de Venda
- Navegação por grupos de produtos e consulta de itens ativos no catálogo.
- Adição, remoção, ajuste de quantidade e reordenação sequencial automática dos itens do pedido.
- Cálculo dinâmico do valor total em tempo real.
- Fluxo completo para **Novo**, **Salvar** (inclusão e edição), **Pesquisar** (via modal de consulta), **Cancelar** e **Excluir** pedidos com controle transacional.
- Carregamento dinâmico dos seletores (**Empresa**, **Usuário**, **Vendedor**, **Forma de Recebimento** e **Status**) a partir do banco, com valores padrão de contingência.

### Cadastro de Clientes / Fornecedores
- Suporte a **Pessoa Física** e **Pessoa Jurídica** com aplicação automática de máscara de CPF/CNPJ.
- Validações obrigatórias antes de persistir no banco (documentos, endereço, contatos e validação numérica do **Código IBGE**).
- Tratamento dedicado para a opção *"Não possui e-mail"* (`np` destacado visualmente).
- Consulta em grade (`TDBGrid`) com carregamento rápido do registro no formulário para edição ou exclusão.

### Interface e Experiência do Usuário
- Menu lateral com animação de hover e alternância fluida entre módulos via `TCardPanel`.
- Suporte à rolagem com a roda do mouse (`OnMouseWheel`) tanto na lista de grupos quanto nas grades de dados.
- Diálogos de erro e validação padronizados com título e ícone da aplicação (`Força de Venda - Erro`).

---

## Tecnologias

| Camada / Recurso | Tecnologia |
| :--- | :--- |
| **Linguagem & UI** | Object Pascal / Delphi 13 (VCL) |
| **Acesso a Dados** | FireDAC (`TFDConnection`, `TFDQuery`, `TFDMemTable`) |
| **Banco de Dados** | Firebird 3.0.5 (SQL Dialect 1 / Charset WIN1252) |
| **Configuração** | Arquivo externo `config.ini` |

---

## Como o sistema funciona

1. Ao iniciar, a aplicação lê os parâmetros de conexão no arquivo `config.ini` localizado no mesmo diretório do executável.
2. O módulo de dados (`uDMConexao`) estabelece a conexão TCP/IP com o servidor Firebird por meio da biblioteca cliente `fbclient.dll`.
3. Todas as operações de gravação, edição, cancelamento e exclusão utilizam transações explícitas (`StartTransaction`, `Commit` e `Rollback`) para garantir a integridade entre cabeçalhos e itens.

---

## Estrutura de distribuição

Para rodar o sistema compilado em qualquer estação Windows, mantenha os arquivos essenciais reunidos na mesma pasta:

```text
FORCAVENDA/
├── ForcaVenda.exe      # Executável principal da aplicação
├── fbclient.dll        # Biblioteca cliente do Firebird (mesma arquitetura do .exe)
└── config.ini          # Parâmetros de conexão com o banco e padrões do pedido
```

---

## Configuração (`config.ini`)

Crie ou edite o arquivo `config.ini` na pasta do executável seguindo o modelo abaixo:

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

---

## Banco de dados

A aplicação integra-se às seguintes tabelas principais da estrutura Firebird:

- `CPAFOR` — Cadastro de clientes e fornecedores.
- `MOVDOC` — Cabeçalho dos pedidos e movimentações de venda.
- `MOVITEM` — Itens vinculados a cada pedido (`ITEMCHAVE` -> `MOVCHAVE`).
- `PRODUTOS` e `GRUPOPROD` — Catálogo e agrupamento de produtos ativos.
- `FUNCIONARIO` — Relação de vendedores disponíveis para seleção no pedido.

---

## Rodando no seu computador

1. Clone este repositório:
   ```bash
   git clone [https://github.com/SEU_USUARIO/forca-de-venda.git](https://github.com/SEU_USUARIO/forca-de-venda.git)
   ```
2. Abra o projeto no **Delphi IDE**.
3. Verifique a disponibilidade da `fbclient.dll` no diretório de saída (`Win32\Debug` ou `Win32\Release`).
4. Configure o `config.ini` apontando para uma base Firebird local ou remota de testes.
5. Compile e execute o projeto (`F9` ou `Shift + F9`).

---

## Segurança

- **Não versione credenciais reais:** mantenha o `config.ini` de produção fora do Git (via `.gitignore`) e deixe apenas um `config.ini.example` com valores fictícios no repositório.
- **Não envie arquivos `.FDB` com dados reais:** bases de dados de clientes nunca devem ser publicadas em repositórios públicos.
- **Acesso remoto restrito:** em ambientes acessíveis pela rede externa, evite utilizar o usuário administrativo `SYSDBA` no arquivo distribuído às estações; prefira criar um usuário restrito no Firebird com permissões (`GRANT`) apenas nas tabelas necessárias e restrinja a porta do serviço no firewall.