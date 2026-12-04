unit uPrincipal;

interface

uses
  uDMConexao, Winapi.Windows, Winapi.Messages, System.SysUtils, System.Variants, System.Classes,
  System.UITypes, Vcl.Graphics, Vcl.Controls, Vcl.Forms, Vcl.Dialogs, Vcl.ExtCtrls, Vcl.WinXPanels,
  System.Math, Vcl.StdCtrls, Vcl.Imaging.pngimage, Vcl.Mask, Vcl.ToolWin, Vcl.ActnMan,
  Vcl.ActnCtrls, Vcl.ActnMenus, Vcl.ComCtrls, Data.DB, FireDAC.Stan.Param,
  FireDAC.Comp.Client, Vcl.Grids, Vcl.DBGrids, Vcl.Buttons;

type
  TfrmPrincipal = class(TForm)
    pnlMenu: TPanel;
    cardTelas: TCardPanel;
    cardPedidoDeVenda: TCard;
    cardClientesFornecedores: TCard;
    lblRodape: TLabel;
    pnlPedidoVenda: TPanel;
    pnlLogo: TPanel;
    lblLinha1: TPanel;
    pnlLinha2: TPanel;
    imgLogoAmpla: TImage;
    imgCarrinho: TImage;
    lblPedidoVenda: TLabel;
    lblTitulo: TLabel;
    lblLegendaTitulo: TLabel;
    pnlClientes: TPanel;
    imgClientes: TImage;
    lblClientes: TLabel;
    pnlLinhaPedido: TPanel;
    pnlLinhaClientes: TPanel;
    tmrHover: TTimer;
    pnlTituloClientes: TPanel;
    lblTituloClientes: TLabel;
    pnlFormulario: TPanel;
    Label1: TLabel;
    edtCnpjCpf: TMaskEdit;
    Label2: TLabel;
    cbxUF: TComboBox;
    Label3: TLabel;
    edtInscRg: TMaskEdit;
    rgPessoaTipo: TRadioGroup;
    rgContribuinte: TRadioGroup;
    rgCategoriaCadastro: TRadioGroup;
    Label4: TLabel;
    edtSequencial: TEdit;
    Label5: TLabel;
    Label6: TLabel;
    edtRazaoNome: TEdit;
    edtNomeFantasia: TEdit;
    Label7: TLabel;
    Label10: TLabel;
    edtBairro: TEdit;
    Label11: TLabel;
    Label12: TLabel;
    edtCidade: TEdit;
    Label13: TLabel;
    cbxUfEndereco: TComboBox;
    Label14: TLabel;
    dtpDataCadastro: TDateTimePicker;
    Label15: TLabel;
    edtEndereco: TEdit;
    Label16: TLabel;
    edtEmailPrincipal: TEdit;
    Label17: TLabel;
    edtEmailSecundario: TEdit;
    Label18: TLabel;
    edtNumero: TEdit;
    Label19: TLabel;
    edtComplemento: TEdit;
    chkSemEmail: TCheckBox;
    Label20: TLabel;
    edtNomeContato: TEdit;
    Label21: TLabel;
    dtpDataNascimento: TDateTimePicker;
    Label22: TLabel;
    Label23: TLabel;
    Label24: TLabel;
    edtCep: TMaskEdit;
    edtCodIbge: TMaskEdit;
    edtDdd: TMaskEdit;
    edtTelefone: TMaskEdit;
    edtCelular: TMaskEdit;
    pnlAcoes: TPanel;
    pnlGrade: TPanel;
    dbgClientes: TDBGrid;
    pnlTituloPedido: TPanel;
    Label25: TLabel;
    pnlCabecalhoPedido: TPanel;
    pnlTituloCabecalho: TPanel;
    Label26: TLabel;
    Label27: TLabel;
    edtSequencialPedido: TEdit;
    Label28: TLabel;
    edtNumInterno: TEdit;
    Label29: TLabel;
    edtNumPedido: TEdit;
    Label30: TLabel;
    edtNumCliente: TEdit;
    edtTextoCliente: TEdit;
    Label31: TLabel;
    dtpDataPedido: TDateTimePicker;
    Label8: TLabel;
    dtpDataFaturado: TDateTimePicker;
    Label9: TLabel;
    cbxCFOP: TComboBox;
    Label32: TLabel;
    cbxEmpresa: TComboBox;
    Label33: TLabel;
    cbxUsuario: TComboBox;
    cbxStatus: TComboBox;
    cbxVendedor: TComboBox;
    cbxFormaRecebimento: TComboBox;
    Label34: TLabel;
    Label35: TLabel;
    Label36: TLabel;
    pnlTituloLancamentos: TPanel;
    Label37: TLabel;
    pnlRodapePedido: TPanel;
    sbtnNovoPedido: TSpeedButton;
    sbtnPesquisarPedido: TSpeedButton;
    pnlExcluirPedido: TPanel;
    sbtnCancelarPedido: TSpeedButton;
    pnlSalvarPedido: TPanel;
    sbtnNovoCliente: TSpeedButton;
    pnlSalvarCliente: TPanel;
    sbtnCancelarCliente: TSpeedButton;
    pnlExcluirCliente: TPanel;
    pnlBaseLancamentos: TPanel;
    pnlGrupoProdutos: TPanel;
    Label38: TLabel;
    sbxGrupoProdutos: TScrollBox;
    dbgCatalogoProdutos: TDBGrid;
    dbgItensPedido: TDBGrid;
    Label39: TLabel;
    Label40: TLabel;
    pnlAddItem: TPanel;
    pnlExcluirItem: TPanel;
    sbtnMenosQuantidade: TSpeedButton;
    sbtnMaisQuantidade: TSpeedButton;
    edtQuantidade: TEdit;
    edtCodigoProduto: TEdit;
    pnlValorTotal: TPanel;
    Label41: TLabel;
    lblValorTotal: TLabel;
    procedure lblPedidoVendaClick(Sender: TObject);
    procedure imgCarrinhoClick(Sender: TObject);
    procedure pnlPedidoVendaClick(Sender: TObject);
    procedure pnlClientesClick(Sender: TObject);
    procedure lblClientesClick(Sender: TObject);
    procedure imgClientesClick(Sender: TObject);
    procedure pnlPedidoVendaMouseEnter(Sender: TObject);
    procedure lblPedidoVendaMouseEnter(Sender: TObject);
    procedure lblClientesMouseEnter(Sender: TObject);
    procedure pnlClientesMouseEnter(Sender: TObject);
    procedure FormCreate(Sender: TObject);
    procedure pnlPedidoVendaMouseLeave(Sender: TObject);
    procedure pnlClientesMouseLeave(Sender: TObject);
    procedure pnlMenuMouseLeave(Sender: TObject);
    procedure tmrHoverTimer(Sender: TObject);
    procedure lblPedidoVendaMouseLeave(Sender: TObject);
    procedure lblClientesMouseLeave(Sender: TObject);
    procedure pnlLinhaPedidoMouseEnter(Sender: TObject);
    procedure pnlLinhaPedidoMouseLeave(Sender: TObject);
    procedure pnlLinhaClientesMouseEnter(Sender: TObject);
    procedure pnlLinhaClientesMouseLeave(Sender: TObject);
    procedure sbtnMaisQuantidadeClick(Sender: TObject);
    procedure sbtnMenosQuantidadeClick(Sender: TObject);
    procedure pnlAddItemClick(Sender: TObject);
    procedure pnlExcluirItemClick(Sender: TObject);
    procedure edtNumClienteExit(Sender: TObject);
    procedure pnlSalvarPedidoClick(Sender: TObject);
    procedure sbtnNovoPedidoClick(Sender: TObject);
    procedure sbtnPesquisarPedidoClick(Sender: TObject);
    procedure sbtnCancelarPedidoClick(Sender: TObject);
    procedure pnlExcluirPedidoClick(Sender: TObject);
    procedure sbtnNovoClienteClick(Sender: TObject);
    procedure pnlSalvarClienteClick(Sender: TObject);
    procedure sbtnCancelarClienteClick(Sender: TObject);
    procedure pnlExcluirClienteClick(Sender: TObject);
    procedure dbgClientesCellClick(Column: TColumn);
    procedure chkSemEmailClick(Sender: TObject);
    procedure rgPessoaTipoClick(Sender: TObject);
    procedure edtCnpjCpfExit(Sender: TObject);
  private
    { Private declarations }
    FItemSelecionado: Integer;
    FHoveredItem: Integer; // 0 = nenhum, 1 = Pedido, 2 = Clientes
    FGrupoSelecionado: Integer;
    FBtnBuscarClientes: TButton;
    FGridBuscaModal: TDBGrid;
    FModalSelecionado: Boolean;
    procedure ExibirErro(const AMensagem: string);
    procedure AtualizarVisualSemEmail;
    function TabelaExisteNoBanco(const ANomeTabela: string): Boolean;
    procedure PreencherComboDeTabela(ACombo: TComboBox; const ATabela, ACampoCod, ACampoDesc: string; const AFiltroExtra: string = '');
    procedure CarregarFuncionariosNoCombo;
    procedure OcultarCampoDdd;
    procedure CarregarCombosPedido;
    procedure CriarBotaoBuscarClientes;
    procedure BotaoBuscarClientesClick(Sender: TObject);
    procedure ModalGridDblClick(Sender: TObject);
    procedure AplicarMascaraCpfCnpj(const ADigitos: string);
    function CorGrupoPorIndice(AIndice: Integer; ASelecionado: Boolean): TColor;
    function SomenteDigitos(const ATexto: string): string;
    function ExtrairCodigoInicial(const ATexto: string): Integer;
    procedure DestacarBotaoGrupo(ACodGrupo: Integer);
    procedure SelecionarItem(AItem: Integer);
    procedure AtualizarHover(AItem: Integer);
    procedure GrupoBotaoClick(Sender: TObject);
    procedure CarregarGruposProdutos;
    procedure FormatarCamposMoeda;
    procedure PrepararTabelaItensPedido;
    procedure AtualizarTotalPedido;
    procedure ReordenarSequencialItens;
    procedure BuscarClientePorCodigo;
    procedure CarregarPedidoPorChave(AChavePedido: Integer);
    procedure SalvarPedido;
    procedure NovoPedido;
    procedure PesquisarPedido;
    procedure CancelarPedido;
    procedure ExcluirPedido;
    procedure AtualizarGradeClientes;
    procedure CarregarClienteParaFormulario(ACodigo: Integer);
    procedure LimparCamposCliente(APerguntarTipo: Boolean);
    procedure SalvarCliente;
    procedure CancelarCliente;
    procedure ExcluirCliente;
    procedure FormMouseWheel(Sender: TObject; Shift: TShiftState; WheelDelta: Integer; MousePos: TPoint; var Handled: Boolean);
    function PedidoEstaCancelado(AChavePedido: Integer): Boolean;
    procedure edtCodIbgeKeyPress(Sender: TObject; var Key: Char);
  public
    { Public declarations }
  end;

var
  frmPrincipal: TfrmPrincipal;

implementation

{$R *.dfm}

procedure TfrmPrincipal.edtCodIbgeKeyPress(Sender: TObject; var Key: Char);
begin
  if not CharInSet(Key, ['0'..'9', #8]) then
    Key := #0;
end;

procedure TfrmPrincipal.ExibirErro(const AMensagem: string);
var
  Dlg: TForm;
begin
  Dlg := CreateMessageDialog(AMensagem, mtError, [mbOK]);
  try
    Dlg.Caption := 'Força de Venda - Erro';
    Dlg.BorderStyle := bsSingle;
    Dlg.BorderIcons := [biSystemMenu];
    if (Application <> nil) and (not Application.Icon.Empty) then
      Dlg.Icon.Assign(Application.Icon)
    else if not Self.Icon.Empty then
      Dlg.Icon.Assign(Self.Icon);
    Dlg.Position := poScreenCenter;
    Dlg.ShowModal;
  finally
    Dlg.Free;
  end;
end;

procedure TfrmPrincipal.AtualizarVisualSemEmail;
begin
  if chkSemEmail.Checked then
  begin
    edtEmailPrincipal.Text := 'np';
    edtEmailPrincipal.Font.Color := clRed;
  end
  else
  begin
    edtEmailPrincipal.Font.Color := clWindowText;
    if SameText(Trim(edtEmailPrincipal.Text), 'np') then
      edtEmailPrincipal.Clear;
  end;
end;

function TfrmPrincipal.SomenteDigitos(const ATexto: string): string;
var
  I: Integer;
begin
  Result := '';
  for I := 1 to Length(ATexto) do
    if CharInSet(ATexto[I], ['0'..'9']) then
      Result := Result + ATexto[I];
end;

function TfrmPrincipal.ExtrairCodigoInicial(const ATexto: string): Integer;
var
  NumStr: string;
  I: Integer;
  T: string;
begin
  T := Trim(ATexto);
  NumStr := '';
  for I := 1 to Length(T) do
    if CharInSet(T[I], ['0'..'9']) then
      NumStr := NumStr + T[I]
    else if NumStr <> '' then
      Break;
  Result := StrToIntDef(NumStr, 0);
end;

function TfrmPrincipal.TabelaExisteNoBanco(const ANomeTabela: string): Boolean;
begin
  Result := False;
  if (not Assigned(dmConexao)) or (not dmConexao.fdConn.Connected) then
    Exit;

  dmConexao.qryExecutor.Close;
  dmConexao.qryExecutor.SQL.Text :=
    'SELECT FIRST 1 1 AS ACHOU ' +
    'FROM RDB$RELATIONS ' +
    'WHERE TRIM(RDB$RELATION_NAME) = :TABELA';
  dmConexao.qryExecutor.ParamByName('TABELA').DataType := ftString;
  dmConexao.qryExecutor.ParamByName('TABELA').AsString := UpperCase(Trim(ANomeTabela));
  dmConexao.qryExecutor.Open;
  Result := not dmConexao.qryExecutor.IsEmpty;
  dmConexao.qryExecutor.Close;
end;

procedure TfrmPrincipal.PreencherComboDeTabela(ACombo: TComboBox;
  const ATabela, ACampoCod, ACampoDesc: string; const AFiltroExtra: string);
var
  CodStr, DescStr, Linha: string;
  SQLStr: string;
begin
  if (not Assigned(ACombo)) or (not Assigned(dmConexao)) or (not dmConexao.fdConn.Connected) then
    Exit;

  if not TabelaExisteNoBanco(ATabela) then
    Exit;

  try
    ACombo.Items.Clear;
    SQLStr := Format('SELECT %s AS COD, %s AS DESCR FROM %s', [ACampoCod, ACampoDesc, ATabela]);
    if Trim(AFiltroExtra) <> '' then
      SQLStr := SQLStr + ' WHERE ' + AFiltroExtra;
    SQLStr := SQLStr + Format(' ORDER BY %s', [ACampoCod]);

    dmConexao.qryExecutor.Close;
    dmConexao.qryExecutor.SQL.Text := SQLStr;
    dmConexao.qryExecutor.Open;

    while not dmConexao.qryExecutor.Eof do
    begin
      CodStr := Trim(dmConexao.qryExecutor.FieldByName('COD').AsString);
      DescStr := Trim(dmConexao.qryExecutor.FieldByName('DESCR').AsString);
      if DescStr <> '' then
        Linha := CodStr + ' - ' + DescStr
      else
        Linha := CodStr;

      if (Trim(Linha) <> '') and (ACombo.Items.IndexOf(Linha) < 0) then
        ACombo.Items.Add(Linha);

      dmConexao.qryExecutor.Next;
    end;
    dmConexao.qryExecutor.Close;
  except
    if dmConexao.qryExecutor.Active then
      dmConexao.qryExecutor.Close;
  end;
end;

procedure TfrmPrincipal.CarregarFuncionariosNoCombo;
var
  IdxCod, IdxNome, I: Integer;
  CodStr, NomeStr, Linha: string;
begin
  if (not Assigned(cbxVendedor)) or (not Assigned(dmConexao)) or (not dmConexao.fdConn.Connected) then
    Exit;

  if not TabelaExisteNoBanco('FUNCIONARIO') then
    Exit;

  try
    dmConexao.qryExecutor.Close;
    dmConexao.qryExecutor.SQL.Text := 'SELECT FIRST 200 * FROM FUNCIONARIO';
    dmConexao.qryExecutor.Open;

    if dmConexao.qryExecutor.FieldCount = 0 then
    begin
      dmConexao.qryExecutor.Close;
      Exit;
    end;

    IdxCod := 0;
    IdxNome := -1;

    for I := 0 to dmConexao.qryExecutor.FieldCount - 1 do
    begin
      if (Pos('COD', UpperCase(dmConexao.qryExecutor.Fields[I].FieldName)) > 0) or
         (Pos('ID', UpperCase(dmConexao.qryExecutor.Fields[I].FieldName)) > 0) then
      begin
        IdxCod := I;
        Break;
      end;
    end;

    for I := 0 to dmConexao.qryExecutor.FieldCount - 1 do
    begin
      if (Pos('NOME', UpperCase(dmConexao.qryExecutor.Fields[I].FieldName)) > 0) or
         (Pos('DESCR', UpperCase(dmConexao.qryExecutor.Fields[I].FieldName)) > 0) then
      begin
        IdxNome := I;
        Break;
      end;
    end;

    if (IdxNome < 0) and (dmConexao.qryExecutor.FieldCount > 1) then
      IdxNome := 1;

    cbxVendedor.Items.Clear;
    while not dmConexao.qryExecutor.Eof do
    begin
      CodStr := Trim(dmConexao.qryExecutor.Fields[IdxCod].AsString);
      if IdxNome >= 0 then
        NomeStr := Trim(dmConexao.qryExecutor.Fields[IdxNome].AsString)
      else
        NomeStr := '';

      if NomeStr <> '' then
        Linha := CodStr + ' - ' + NomeStr
      else
        Linha := CodStr;

      if (Trim(Linha) <> '') and (cbxVendedor.Items.IndexOf(Linha) < 0) then
        cbxVendedor.Items.Add(Linha);

      dmConexao.qryExecutor.Next;
    end;

    dmConexao.qryExecutor.Close;
  except
    if dmConexao.qryExecutor.Active then
      dmConexao.qryExecutor.Close;
  end;
end;

procedure TfrmPrincipal.OcultarCampoDdd;
var
  I: Integer;
  Lbl: TLabel;
begin
  if Assigned(edtDdd) then
  begin
    edtDdd.Visible := False;
    edtDdd.Enabled := False;
    edtDdd.Clear;

    if Assigned(edtDdd.Parent) then
    begin
      for I := 0 to edtDdd.Parent.ControlCount - 1 do
      begin
        if edtDdd.Parent.Controls[I] is TLabel then
        begin
          Lbl := TLabel(edtDdd.Parent.Controls[I]);
          if SameText(Trim(Lbl.Caption), 'DDD') or (Lbl.FocusControl = edtDdd) then
            Lbl.Visible := False;
        end;
      end;
    end;
  end;
end;

procedure TfrmPrincipal.CarregarCombosPedido;
var
  I, IndiceAlvo: Integer;
  Prefixo: string;
begin
  // 1) Empresa
  if TabelaExisteNoBanco('EMPRESA') then
    PreencherComboDeTabela(cbxEmpresa, 'EMPRESA', 'EMPCODIGO', 'EMPNOME')
  else if TabelaExisteNoBanco('EMPRESAS') then
    PreencherComboDeTabela(cbxEmpresa, 'EMPRESAS', 'EMPCODIGO', 'EMPNOME')
  else if TabelaExisteNoBanco('CFGEMP') then
    PreencherComboDeTabela(cbxEmpresa, 'CFGEMP', 'EMPCODIGO', 'EMPNOME');

  if cbxEmpresa.Items.Count = 0 then
    cbxEmpresa.Items.Add('1 - EMPRESA PRINCIPAL');

// 2) Usuário (ocultando MASTER)
  if TabelaExisteNoBanco('USUARIOS') then
   PreencherComboDeTabela(cbxUsuario, 'USUARIOS', 'USUCODIGO', 'USUNOME', 'UPPER(TRIM(USUNOME)) <> ''MASTER''')
  else if TabelaExisteNoBanco('USUARIO') then
    PreencherComboDeTabela(cbxUsuario, 'USUARIO', 'USUCODIGO', 'USUNOME', 'UPPER(TRIM(USUNOME)) <> ''MASTER''');

  if cbxUsuario.Items.Count = 0 then
    cbxUsuario.Items.Add('1 - ADMINISTRADOR');

  // 3) Vendedor (tabela FUNCIONARIO)
  CarregarFuncionariosNoCombo;
  if cbxVendedor.Items.Count = 0 then
  begin
    cbxVendedor.Items.Add('1 - VENDEDOR PADRÃO');
    cbxVendedor.Items.Add('2 - VENDEDOR EXTERNO');
  end;

  // 4) Forma de Recebimento
  if TabelaExisteNoBanco('FORMAPAG') then
    PreencherComboDeTabela(cbxFormaRecebimento, 'FORMAPAG', 'FPGCODIGO', 'FPGDESCRICAO')
  else if TabelaExisteNoBanco('FORMAS_PAGAMENTO') then
    PreencherComboDeTabela(cbxFormaRecebimento, 'FORMAS_PAGAMENTO', 'CODIGO', 'DESCRICAO')
  else if TabelaExisteNoBanco('CONDPAG') then
    PreencherComboDeTabela(cbxFormaRecebimento, 'CONDPAG', 'CPGCODIGO', 'CPGDESCRICAO');

  if cbxFormaRecebimento.Items.Count = 0 then
  begin
    cbxFormaRecebimento.Items.Add('1 - À VISTA / DINHEIRO');
    cbxFormaRecebimento.Items.Add('2 - PIX');
    cbxFormaRecebimento.Items.Add('3 - CARTÃO');
    cbxFormaRecebimento.Items.Add('4 - A PRAZO / BOLETO');
  end;

  // 5) Status (alinhado ao valor 1 / nulo encontrado em MOVDOC.MOVSTATUS)
  if cbxStatus.Items.Count = 0 then
  begin
    cbxStatus.Items.Add('1 - ABERTO');
    cbxStatus.Items.Add('2 - FATURADO');
    cbxStatus.Items.Add('3 - CANCELADO');
  end;

  if Assigned(dmConexao) then
  begin
    Prefixo := IntToStr(dmConexao.Empresa) + ' - ';
    IndiceAlvo := -1;
    for I := 0 to cbxEmpresa.Items.Count - 1 do
      if Pos(Prefixo, cbxEmpresa.Items[I]) = 1 then
      begin
        IndiceAlvo := I;
        Break;
      end;
    if IndiceAlvo >= 0 then
      cbxEmpresa.ItemIndex := IndiceAlvo
    else if cbxEmpresa.Items.Count > 0 then
      cbxEmpresa.ItemIndex := 0;

    Prefixo := IntToStr(dmConexao.Usuario) + ' - ';
    IndiceAlvo := -1;
    for I := 0 to cbxUsuario.Items.Count - 1 do
      if Pos(Prefixo, cbxUsuario.Items[I]) = 1 then
      begin
        IndiceAlvo := I;
        Break;
      end;
    if IndiceAlvo >= 0 then
      cbxUsuario.ItemIndex := IndiceAlvo
    else if cbxUsuario.Items.Count > 0 then
      cbxUsuario.ItemIndex := 0;
  end;

  if (cbxVendedor.ItemIndex < 0) and (cbxVendedor.Items.Count > 0) then
    cbxVendedor.ItemIndex := 0;

  if (cbxFormaRecebimento.ItemIndex < 0) and (cbxFormaRecebimento.Items.Count > 0) then
    cbxFormaRecebimento.ItemIndex := 0;

  if (cbxStatus.ItemIndex < 0) and (cbxStatus.Items.Count > 0) then
    cbxStatus.ItemIndex := 0;
end;

procedure TfrmPrincipal.AplicarMascaraCpfCnpj(const ADigitos: string);
var
  D: string;
begin
  D := SomenteDigitos(ADigitos);

  // Remove máscara antes de inserir o texto para evitar corte/travamento em literais
  edtCnpjCpf.EditMask := '';
  if rgPessoaTipo.ItemIndex = 1 then
  begin
    if Length(D) > 11 then
      D := Copy(D, 1, 11);
    edtCnpjCpf.EditMask := '000\.000\.000\-00;0;_';
  end
  else
  begin
    if Length(D) > 14 then
      D := Copy(D, 1, 14);
    edtCnpjCpf.EditMask := '00\.000\.000\/0000\-00;0;_';
  end;
  edtCnpjCpf.Text := D;
end;

procedure TfrmPrincipal.edtCnpjCpfExit(Sender: TObject);
begin
  AplicarMascaraCpfCnpj(edtCnpjCpf.Text);
end;

procedure TfrmPrincipal.rgPessoaTipoClick(Sender: TObject);
begin
  AplicarMascaraCpfCnpj(edtCnpjCpf.Text);
end;

procedure TfrmPrincipal.CriarBotaoBuscarClientes;
begin
  if Assigned(FBtnBuscarClientes) then
    Exit;

  FBtnBuscarClientes := TButton.Create(Self);
  FBtnBuscarClientes.Parent := edtNumCliente.Parent;
  FBtnBuscarClientes.Caption := '...';
  FBtnBuscarClientes.Width := 26;
  FBtnBuscarClientes.Height := edtNumCliente.Height;
  FBtnBuscarClientes.Left := edtNumCliente.Left + edtNumCliente.Width + 4;
  FBtnBuscarClientes.Top := edtNumCliente.Top;
  FBtnBuscarClientes.Anchors := edtNumCliente.Anchors;
  FBtnBuscarClientes.OnClick := BotaoBuscarClientesClick;
end;

procedure TfrmPrincipal.ModalGridDblClick(Sender: TObject);
var
  FormPai: TCustomForm;
begin
  FModalSelecionado := True;
  if Sender is TControl then
  begin
    FormPai := GetParentForm(TControl(Sender));
    if FormPai <> nil then
      FormPai.ModalResult := mrOk;
  end;
end;

procedure TfrmPrincipal.BotaoBuscarClientesClick(Sender: TObject);
var
  FrmBusca: TForm;
  QryBusca: TFDQuery;
  DsBusca: TDataSource;
begin
  if (not Assigned(dmConexao)) or (not dmConexao.fdConn.Connected) then
  begin
    ExibirErro('Conexão com o banco não está ativa.');
    Exit;
  end;

  QryBusca := TFDQuery.Create(nil);
  DsBusca := TDataSource.Create(nil);
  FrmBusca := TForm.Create(nil);
  try
    QryBusca.Connection := dmConexao.fdConn;
    QryBusca.SQL.Text :=
      'SELECT FORCODIGO, FORNOME, FORCNPJ, FORCIDADE, FORESTADO ' +
      'FROM CPAFOR ' +
      'ORDER BY FORCODIGO DESC';
    QryBusca.Open;
    DsBusca.DataSet := QryBusca;

    FrmBusca.Caption := 'Clientes';
    FrmBusca.Width := 760;
    FrmBusca.Height := 450;
    FrmBusca.Position := poScreenCenter;

    FGridBuscaModal := TDBGrid.Create(FrmBusca);
    FGridBuscaModal.Parent := FrmBusca;
    FGridBuscaModal.Align := alClient;
    FGridBuscaModal.DataSource := DsBusca;
    FGridBuscaModal.Options := [dgTitles, dgIndicator, dgColumnResize, dgColLines, dgRowLines, dgTabs, dgRowSelect, dgAlwaysShowSelection];
    FGridBuscaModal.ReadOnly := True;
    FGridBuscaModal.OnDblClick := ModalGridDblClick;

    FModalSelecionado := False;
    FrmBusca.ShowModal;

    if FModalSelecionado and (not QryBusca.IsEmpty) then
    begin
      edtNumCliente.Text := IntToStr(QryBusca.FieldByName('FORCODIGO').AsInteger);
      edtTextoCliente.Text := QryBusca.FieldByName('FORNOME').AsString;
    end;
  finally
    FGridBuscaModal := nil;
    FrmBusca.Free;
    DsBusca.Free;
    QryBusca.Free;
  end;
end;

procedure TfrmPrincipal.FormCreate(Sender: TObject);
begin
  FGrupoSelecionado := -1;
  OnMouseWheel := FormMouseWheel;

  OcultarCampoDdd;
  CriarBotaoBuscarClientes;
  rgPessoaTipo.OnClick := rgPessoaTipoClick;
  edtCnpjCpf.OnExit := edtCnpjCpfExit;
  edtNumCliente.OnExit := edtNumClienteExit;
  pnlSalvarPedido.OnClick := pnlSalvarPedidoClick;
  sbtnNovoPedido.OnClick := sbtnNovoPedidoClick;
  sbtnPesquisarPedido.OnClick := sbtnPesquisarPedidoClick;
  sbtnCancelarPedido.OnClick := sbtnCancelarPedidoClick;
  pnlExcluirPedido.OnClick := pnlExcluirPedidoClick;
  edtCodIbge.OnKeyPress := edtCodIbgeKeyPress;

  sbtnNovoCliente.OnClick := sbtnNovoClienteClick;
  pnlSalvarCliente.OnClick := pnlSalvarClienteClick;
  sbtnCancelarCliente.OnClick := sbtnCancelarClienteClick;
  pnlExcluirCliente.OnClick := pnlExcluirClienteClick;
  dbgClientes.OnCellClick := dbgClientesCellClick;
  chkSemEmail.OnClick := chkSemEmailClick;

  if Assigned(dmConexao) and (not dmConexao.fdConn.Connected) then
    dmConexao.fdConn.Connected := True;

  CarregarCombosPedido;
  dtpDataPedido.Date := Date;
  dtpDataFaturado.Date := Date;
  dtpDataCadastro.Date := Date;
  dtpDataNascimento.Date := Date;
  edtQuantidade.Text := '1';

  PrepararTabelaItensPedido;
  SelecionarItem(1);
  CarregarGruposProdutos;
  AtualizarGradeClientes;
  LimparCamposCliente(False);
end;

procedure TfrmPrincipal.BuscarClientePorCodigo;
var
  CodCli: Integer;
begin
  if (not Assigned(dmConexao)) or (not dmConexao.fdConn.Connected) then
    Exit;

  CodCli := StrToIntDef(Trim(edtNumCliente.Text), 0);
  if CodCli <= 0 then
  begin
    edtTextoCliente.Clear;
    Exit;
  end;

  dmConexao.qryExecutor.Close;
  dmConexao.qryExecutor.SQL.Text :=
    'SELECT FIRST 1 FORCODIGO, FORNOME, FORCNPJ ' +
    'FROM CPAFOR ' +
    'WHERE FORCODIGO = :COD';
  dmConexao.qryExecutor.ParamByName('COD').DataType := ftInteger;
  dmConexao.qryExecutor.ParamByName('COD').AsInteger := CodCli;
  dmConexao.qryExecutor.Open;

  if not dmConexao.qryExecutor.IsEmpty then
    edtTextoCliente.Text := dmConexao.qryExecutor.FieldByName('FORNOME').AsString
  else
  begin
    edtTextoCliente.Clear;
    ExibirErro('Cliente não encontrado na tabela CPAFOR.');
  end;
  dmConexao.qryExecutor.Close;
end;

procedure TfrmPrincipal.edtNumClienteExit(Sender: TObject);
begin
  BuscarClientePorCodigo;
end;

procedure TfrmPrincipal.pnlSalvarPedidoClick(Sender: TObject);
begin
  SalvarPedido;
end;

procedure TfrmPrincipal.sbtnNovoPedidoClick(Sender: TObject);
begin
  NovoPedido;
end;

procedure TfrmPrincipal.sbtnPesquisarPedidoClick(Sender: TObject);
begin
  PesquisarPedido;
end;

procedure TfrmPrincipal.sbtnCancelarPedidoClick(Sender: TObject);
begin
  CancelarPedido;
end;

procedure TfrmPrincipal.pnlExcluirPedidoClick(Sender: TObject);
begin
  ExcluirPedido;
end;

procedure TfrmPrincipal.NovoPedido;
begin
  edtSequencialPedido.Clear;
  edtNumInterno.Clear;
  edtNumPedido.Clear;
  edtNumCliente.Clear;
  edtTextoCliente.Clear;
  edtCodigoProduto.Clear;
  pnlSalvarPedido.Enabled := True;
  edtQuantidade.Text := '1';
  dtpDataPedido.Date := Date;
  dtpDataFaturado.Date := Date;
  CarregarCombosPedido;
  PrepararTabelaItensPedido;
  if edtNumCliente.CanFocus then
    edtNumCliente.SetFocus;
end;

function TfrmPrincipal.PedidoEstaCancelado(AChavePedido: Integer): Boolean;
var
  QryCanc: TFDQuery;
  FldCanc: TField;
begin
  Result := False;
  if (AChavePedido <= 0) or (not Assigned(dmConexao)) or (not dmConexao.fdConn.Connected) then
    Exit;

  QryCanc := TFDQuery.Create(nil);
  try
    QryCanc.Connection := dmConexao.fdConn;
    QryCanc.SQL.Text := 'SELECT FIRST 1 * FROM MOVDOC WHERE MOVCHAVE = :CHAVE';
    QryCanc.ParamByName('CHAVE').DataType := ftInteger;
    QryCanc.ParamByName('CHAVE').AsInteger := AChavePedido;
    QryCanc.Open;

    if not QryCanc.IsEmpty then
    begin
      FldCanc := QryCanc.FindField('MOVCANCELADA');
      if (FldCanc <> nil) and (UpperCase(Trim(FldCanc.AsString)) = 'S') then
        Result := True;
    end;
  finally
    QryCanc.Free;
  end;
end;

procedure TfrmPrincipal.CarregarPedidoPorChave(AChavePedido: Integer);
var
  QryCab, QryItens: TFDQuery;
  SeqStr: string;
  FldDoc, FldDataFech, FldCfop: TField;
begin
  if (AChavePedido <= 0) or (not Assigned(dmConexao)) or (not dmConexao.fdConn.Connected) then
    Exit;

  QryCab := TFDQuery.Create(nil);
  QryItens := TFDQuery.Create(nil);
  try
    QryCab.Connection := dmConexao.fdConn;
    QryCab.SQL.Text :=
      'SELECT FIRST 1 M.*, C.FORNOME ' +
      'FROM MOVDOC M ' +
      'LEFT JOIN CPAFOR C ON C.FORCODIGO = M.MOVCLIFOR ' +
      'WHERE M.MOVCHAVE = :CHAVE';
    QryCab.ParamByName('CHAVE').DataType := ftInteger;
    QryCab.ParamByName('CHAVE').AsInteger := AChavePedido;
    QryCab.Open;

    if QryCab.IsEmpty then
    begin
      ExibirErro('Pedido não encontrado na tabela MOVDOC.');
      Exit;
    end;

    CarregarCombosPedido;
    SeqStr := IntToStr(QryCab.FieldByName('MOVCHAVE').AsInteger);
    edtSequencialPedido.Text := SeqStr;

    FldDoc := QryCab.FindField('MOVDOCUMENTO');
    if (FldDoc <> nil) and (Trim(FldDoc.AsString) <> '') then
      edtNumPedido.Text := FldDoc.AsString
    else
      edtNumPedido.Text := SeqStr;

    edtNumCliente.Text := IntToStr(QryCab.FieldByName('MOVCLIFOR').AsInteger);
    edtTextoCliente.Text := QryCab.FieldByName('FORNOME').AsString;

    if not QryCab.FieldByName('MOVDATA').IsNull then
      dtpDataPedido.Date := QryCab.FieldByName('MOVDATA').AsDateTime;

    FldDataFech := QryCab.FindField('MOVDATAFECHAMENTO');
    if FldDataFech = nil then
      FldDataFech := QryCab.FindField('MOVDTFECHAMENTO');
    if (FldDataFech <> nil) and (not FldDataFech.IsNull) then
      dtpDataFaturado.Date := FldDataFech.AsDateTime;

    FldCfop := QryCab.FindField('MOVCFOP');
    if (FldCfop <> nil) and (not FldCfop.IsNull) then
      cbxCFOP.Text := FldCfop.AsString;

    PrepararTabelaItensPedido;

    QryItens.Connection := dmConexao.fdConn;
    QryItens.SQL.Text :=
      'SELECT ITEMSEQUENCIAL, ITEMPRODUTO, ITEMDESCRICAO, ITEMQUANTIA, ITEMVALORUNIT, ITEMVALOR ' +
      'FROM MOVITEM ' +
      'WHERE ITEMCHAVE = :CHAVE ' +
      'ORDER BY ITEMSEQUENCIAL';
    QryItens.ParamByName('CHAVE').DataType := ftInteger;
    QryItens.ParamByName('CHAVE').AsInteger := AChavePedido;
    QryItens.Open;

    dmConexao.mtItensPedido.DisableControls;
    try
      while not QryItens.Eof do
      begin
        dmConexao.mtItensPedido.Append;
        dmConexao.mtItensPedido.FieldByName('ITEMSEQUENCIAL').AsInteger :=
          QryItens.FieldByName('ITEMSEQUENCIAL').AsInteger;
        dmConexao.mtItensPedido.FieldByName('ITEMPRODUTO').AsInteger :=
          QryItens.FieldByName('ITEMPRODUTO').AsInteger;
        dmConexao.mtItensPedido.FieldByName('ITEMDESCRICAO').AsString :=
          QryItens.FieldByName('ITEMDESCRICAO').AsString;
        dmConexao.mtItensPedido.FieldByName('ITEMQUANTIA').AsFloat :=
          QryItens.FieldByName('ITEMQUANTIA').AsFloat;
        dmConexao.mtItensPedido.FieldByName('ITEMVALORUNIT').AsFloat :=
          QryItens.FieldByName('ITEMVALORUNIT').AsFloat;
        dmConexao.mtItensPedido.FieldByName('ITEMVALOR').AsFloat :=
          QryItens.FieldByName('ITEMVALOR').AsFloat;
        dmConexao.mtItensPedido.Post;
        QryItens.Next;
      end;

      if PedidoEstaCancelado(AChavePedido) then
      begin
        pnlSalvarPedido.Enabled := False;
        ExibirErro('Este pedido está cancelado e não pode ser alterado.');
      end
      else
        pnlSalvarPedido.Enabled := True;

    finally
      dmConexao.mtItensPedido.EnableControls;
    end;

    FormatarCamposMoeda;
    AtualizarTotalPedido;
  finally
    QryItens.Free;
    QryCab.Free;
  end;
end;

procedure TfrmPrincipal.PesquisarPedido;
var
  FrmBusca: TForm;
  QryPedidosBusca: TFDQuery;
  DsPedidosBusca: TDataSource;
begin
  if (not Assigned(dmConexao)) or (not dmConexao.fdConn.Connected) then
  begin
    ExibirErro('Conexão com o banco não está ativa.');
    Exit;
  end;

  QryPedidosBusca := TFDQuery.Create(nil);
  DsPedidosBusca := TDataSource.Create(nil);
  FrmBusca := TForm.Create(nil);
  try
    QryPedidosBusca.Connection := dmConexao.fdConn;
    QryPedidosBusca.SQL.Text :=
      'SELECT M.MOVCHAVE, M.MOVDOCUMENTO, M.MOVCLIFOR, C.FORNOME, M.MOVDATA, M.MOVTOTAL ' +
      'FROM MOVDOC M ' +
      'LEFT JOIN CPAFOR C ON C.FORCODIGO = M.MOVCLIFOR ' +
      'ORDER BY M.MOVCHAVE DESC';
    QryPedidosBusca.Open;
    DsPedidosBusca.DataSet := QryPedidosBusca;

    FrmBusca.Caption := 'Pedidos';
    FrmBusca.Width := 820;
    FrmBusca.Height := 480;
    FrmBusca.Position := poScreenCenter;

    FGridBuscaModal := TDBGrid.Create(FrmBusca);
    FGridBuscaModal.Parent := FrmBusca;
    FGridBuscaModal.Align := alClient;
    FGridBuscaModal.DataSource := DsPedidosBusca;
    FGridBuscaModal.Options := [dgTitles, dgIndicator, dgColumnResize, dgColLines, dgRowLines, dgTabs, dgRowSelect, dgAlwaysShowSelection];
    FGridBuscaModal.ReadOnly := True;
    FGridBuscaModal.OnDblClick := ModalGridDblClick;

    FModalSelecionado := False;
    FrmBusca.ShowModal;

    if FModalSelecionado and (not QryPedidosBusca.IsEmpty) then
      CarregarPedidoPorChave(QryPedidosBusca.FieldByName('MOVCHAVE').AsInteger);
  finally
    FGridBuscaModal := nil;
    FrmBusca.Free;
    DsPedidosBusca.Free;
    QryPedidosBusca.Free;
  end;
end;

procedure TfrmPrincipal.CancelarPedido;
var
  CodPedido: Integer;
begin
  CodPedido := StrToIntDef(Trim(edtSequencialPedido.Text), 0);
  if (CodPedido > 0) and Assigned(dmConexao) and dmConexao.fdConn.Connected then
  begin
    if MessageDlg('Deseja marcar o pedido ' + IntToStr(CodPedido) + ' como cancelado no banco?',
                  mtConfirmation, [mbYes, mbNo], 0) = mrYes then
    begin
      dmConexao.fdConn.StartTransaction;
      try
        dmConexao.qryExecutor.Close;
        dmConexao.qryExecutor.SQL.Text :=
          'UPDATE MOVDOC SET MOVCANCELADA = ''S'' WHERE MOVCHAVE = :CHAVE';
        dmConexao.qryExecutor.ParamByName('CHAVE').DataType := ftInteger;
        dmConexao.qryExecutor.ParamByName('CHAVE').AsInteger := CodPedido;
        dmConexao.qryExecutor.ExecSQL;
        dmConexao.fdConn.Commit;
        ShowMessage('Pedido ' + IntToStr(CodPedido) + ' cancelado.');
        NovoPedido;
        Exit;
      except
        on E: Exception do
        begin
          if dmConexao.fdConn.InTransaction then
            dmConexao.fdConn.Rollback;
          ExibirErro('Erro ao cancelar pedido: ' + E.Message);
          Exit;
        end;
      end;
    end;
  end;

  NovoPedido;
end;

procedure TfrmPrincipal.ExcluirPedido;
var
  CodPedido: Integer;
begin
  CodPedido := StrToIntDef(Trim(edtSequencialPedido.Text), 0);
  if CodPedido <= 0 then
  begin
    ExibirErro('Pesquise ou selecione um pedido salvo para excluir.');
    Exit;
  end;

  if (not Assigned(dmConexao)) or (not dmConexao.fdConn.Connected) then
  begin
    ExibirErro('Conexão com o banco não está ativa.');
    Exit;
  end;

  if MessageDlg('Confirma a exclusão definitiva do pedido ' + IntToStr(CodPedido) + ' e seus itens?',
                mtConfirmation, [mbYes, mbNo], 0) <> mrYes then
    Exit;

  dmConexao.fdConn.StartTransaction;
  try
    dmConexao.qryExecutor.Close;
    dmConexao.qryExecutor.SQL.Text := 'DELETE FROM MOVITEM WHERE ITEMCHAVE = :CHAVE';
    dmConexao.qryExecutor.ParamByName('CHAVE').DataType := ftInteger;
    dmConexao.qryExecutor.ParamByName('CHAVE').AsInteger := CodPedido;
    dmConexao.qryExecutor.ExecSQL;

    dmConexao.qryExecutor.Close;
    dmConexao.qryExecutor.SQL.Text := 'DELETE FROM MOVDOC WHERE MOVCHAVE = :CHAVE';
    dmConexao.qryExecutor.ParamByName('CHAVE').DataType := ftInteger;
    dmConexao.qryExecutor.ParamByName('CHAVE').AsInteger := CodPedido;
    dmConexao.qryExecutor.ExecSQL;

    dmConexao.fdConn.Commit;
    ShowMessage('Pedido ' + IntToStr(CodPedido) + ' excluído com sucesso.');
    NovoPedido;
  except
    on E: Exception do
    begin
      if dmConexao.fdConn.InTransaction then
        dmConexao.fdConn.Rollback;
      ExibirErro('Erro ao excluir pedido: ' + E.Message);
    end;
  end;
end;

procedure TfrmPrincipal.SalvarPedido;
var
  ProxChaveMov, CodCFOP, CodEmpresa, CodUsuario: Integer;
  TotalPedido: Double;
  EhAlteracao: Boolean;
begin
  if (not Assigned(dmConexao)) or (not dmConexao.fdConn.Connected) then
  begin
    ExibirErro('Conexão com o banco não está ativa.');
    Exit;
  end;

  if StrToIntDef(Trim(edtNumCliente.Text), 0) <= 0 then
  begin
    ExibirErro('Informe o código do cliente antes de salvar o pedido.');
    if edtNumCliente.CanFocus then
      edtNumCliente.SetFocus;
    Exit;
  end;

  if (not dmConexao.mtItensPedido.Active) or dmConexao.mtItensPedido.IsEmpty then
  begin
    ExibirErro('Adicione pelo menos um item ao pedido antes de salvar.');
    Exit;
  end;

  ReordenarSequencialItens;
  CodCFOP := ExtrairCodigoInicial(cbxCFOP.Text);

  CodEmpresa := ExtrairCodigoInicial(cbxEmpresa.Text);
  if CodEmpresa <= 0 then
    CodEmpresa := dmConexao.Empresa;

  CodUsuario := ExtrairCodigoInicial(cbxUsuario.Text);
  if CodUsuario <= 0 then
    CodUsuario := dmConexao.Usuario;

  TotalPedido := 0;
  dmConexao.mtItensPedido.DisableControls;
  try
    dmConexao.mtItensPedido.First;
    while not dmConexao.mtItensPedido.Eof do
    begin
      TotalPedido := TotalPedido + dmConexao.mtItensPedido.FieldByName('ITEMVALOR').AsFloat;
      dmConexao.mtItensPedido.Next;
    end;
  finally
    dmConexao.mtItensPedido.EnableControls;
  end;

  ProxChaveMov := StrToIntDef(Trim(edtSequencialPedido.Text), 0);
  EhAlteracao := ProxChaveMov > 0;

  dmConexao.fdConn.StartTransaction;
  try
    if not EhAlteracao then
    begin
      dmConexao.qryExecutor.Close;
      dmConexao.qryExecutor.SQL.Text := 'SELECT COALESCE(MAX(MOVCHAVE), 0) + 1 AS PROX FROM MOVDOC';
      dmConexao.qryExecutor.Open;
      ProxChaveMov := dmConexao.qryExecutor.FieldByName('PROX').AsInteger;
      dmConexao.qryExecutor.Close;

      dmConexao.qryExecutor.SQL.Text :=
        'INSERT INTO MOVDOC (' +
        '  MOVCHAVE, MOVDOCUMENTO, MOVCLIFOR, MOVDATA, MOVDATAFECHAMENTO, ' +
        '  MOVCFOP, MOVVALOR, MOVTOTAL, MOVEMPRESA, MOVUSUARIO' +
        ') VALUES (' +
        '  :MOVCHAVE, :MOVDOCUMENTO, :MOVCLIFOR, :MOVDATA, :MOVDATAFECHAMENTO, ' +
        '  :MOVCFOP, :MOVVALOR, :MOVTOTAL, :MOVEMPRESA, :MOVUSUARIO' +
        ')';
    end
    else
    begin
    if EhAlteracao and PedidoEstaCancelado(ProxChaveMov) then
    begin
      ExibirErro('Este pedido está cancelado no banco e não pode ser alterado.');
      Exit;
    end;
      dmConexao.qryExecutor.SQL.Text :=
        'UPDATE MOVDOC SET ' +
        '  MOVCLIFOR = :MOVCLIFOR, MOVDATA = :MOVDATA, MOVDATAFECHAMENTO = :MOVDATAFECHAMENTO, ' +
        '  MOVCFOP = :MOVCFOP, MOVVALOR = :MOVVALOR, MOVTOTAL = :MOVTOTAL, ' +
        '  MOVEMPRESA = :MOVEMPRESA, MOVUSUARIO = :MOVUSUARIO ' +
        'WHERE MOVCHAVE = :MOVCHAVE';
    end;

    dmConexao.qryExecutor.ParamByName('MOVCHAVE').AsInteger := ProxChaveMov;
    if not EhAlteracao then
      dmConexao.qryExecutor.ParamByName('MOVDOCUMENTO').AsString := IntToStr(ProxChaveMov);
    dmConexao.qryExecutor.ParamByName('MOVCLIFOR').AsInteger := StrToIntDef(Trim(edtNumCliente.Text), 0);
    dmConexao.qryExecutor.ParamByName('MOVDATA').AsDate := dtpDataPedido.Date;
    dmConexao.qryExecutor.ParamByName('MOVDATAFECHAMENTO').AsDate := dtpDataFaturado.Date;

    dmConexao.qryExecutor.ParamByName('MOVCFOP').DataType := ftInteger;
    if CodCFOP > 0 then
      dmConexao.qryExecutor.ParamByName('MOVCFOP').AsInteger := CodCFOP
    else
      dmConexao.qryExecutor.ParamByName('MOVCFOP').Clear;

    dmConexao.qryExecutor.ParamByName('MOVVALOR').AsFloat := TotalPedido;
    dmConexao.qryExecutor.ParamByName('MOVTOTAL').AsFloat := TotalPedido;
    dmConexao.qryExecutor.ParamByName('MOVEMPRESA').AsInteger := CodEmpresa;
    dmConexao.qryExecutor.ParamByName('MOVUSUARIO').AsInteger := CodUsuario;
    dmConexao.qryExecutor.ExecSQL;

    if EhAlteracao then
    begin
      dmConexao.qryExecutor.Close;
      dmConexao.qryExecutor.SQL.Text := 'DELETE FROM MOVITEM WHERE ITEMCHAVE = :CHAVE';
      dmConexao.qryExecutor.ParamByName('CHAVE').DataType := ftInteger;
      dmConexao.qryExecutor.ParamByName('CHAVE').AsInteger := ProxChaveMov;
      dmConexao.qryExecutor.ExecSQL;
    end;

    dmConexao.mtItensPedido.DisableControls;
    try
      dmConexao.mtItensPedido.First;
      while not dmConexao.mtItensPedido.Eof do
      begin
        dmConexao.qryExecutor.SQL.Text :=
          'INSERT INTO MOVITEM (' +
          '  ITEMCHAVE, ITEMPRODUTO, ITEMSEQUENCIAL, ITEMDESCRICAO, ' +
          '  ITEMQUANTIA, ITEMVALORUNIT, ITEMVALOR, ITEMEMPRESA, ITEMUSUARIO' +
          ') VALUES (' +
          '  :ITEMCHAVE, :ITEMPRODUTO, :ITEMSEQUENCIAL, :ITEMDESCRICAO, ' +
          '  :ITEMQUANTIA, :ITEMVALORUNIT, :ITEMVALOR, :ITEMEMPRESA, :ITEMUSUARIO' +
          ')';
        dmConexao.qryExecutor.ParamByName('ITEMCHAVE').AsInteger := ProxChaveMov;
        dmConexao.qryExecutor.ParamByName('ITEMPRODUTO').AsInteger := dmConexao.mtItensPedido.FieldByName('ITEMPRODUTO').AsInteger;
        dmConexao.qryExecutor.ParamByName('ITEMSEQUENCIAL').AsInteger := dmConexao.mtItensPedido.FieldByName('ITEMSEQUENCIAL').AsInteger;
        dmConexao.qryExecutor.ParamByName('ITEMDESCRICAO').AsString := dmConexao.mtItensPedido.FieldByName('ITEMDESCRICAO').AsString;
        dmConexao.qryExecutor.ParamByName('ITEMQUANTIA').AsFloat := dmConexao.mtItensPedido.FieldByName('ITEMQUANTIA').AsFloat;
        dmConexao.qryExecutor.ParamByName('ITEMVALORUNIT').AsFloat := dmConexao.mtItensPedido.FieldByName('ITEMVALORUNIT').AsFloat;
        dmConexao.qryExecutor.ParamByName('ITEMVALOR').AsFloat := dmConexao.mtItensPedido.FieldByName('ITEMVALOR').AsFloat;
        dmConexao.qryExecutor.ParamByName('ITEMEMPRESA').AsInteger := CodEmpresa;
        dmConexao.qryExecutor.ParamByName('ITEMUSUARIO').AsInteger := CodUsuario;
        dmConexao.qryExecutor.ExecSQL;

        dmConexao.mtItensPedido.Next;
      end;
    finally
      dmConexao.mtItensPedido.EnableControls;
    end;

    dmConexao.fdConn.Commit;

    edtSequencialPedido.Text := IntToStr(ProxChaveMov);
    if Trim(edtNumPedido.Text) = '' then
      edtNumPedido.Text := IntToStr(ProxChaveMov);
    ShowMessage('Pedido ' + IntToStr(ProxChaveMov) + ' salvo com sucesso!');
  except
    on E: Exception do
    begin
      if dmConexao.fdConn.InTransaction then
        dmConexao.fdConn.Rollback;
      ExibirErro('Erro ao salvar pedido: ' + E.Message);
    end;
  end;
end;

procedure TfrmPrincipal.AtualizarGradeClientes;
begin
  if (not Assigned(dmConexao)) or (not dmConexao.fdConn.Connected) then
    Exit;

  if not Assigned(dbgClientes.DataSource) then
    dbgClientes.DataSource := dmConexao.dsClientes;

  if Assigned(dbgClientes.DataSource) and (dbgClientes.DataSource.DataSet is TFDQuery) then
  begin
    TFDQuery(dbgClientes.DataSource.DataSet).Close;
    TFDQuery(dbgClientes.DataSource.DataSet).SQL.Text :=
      'SELECT FORCODIGO, FORNOME, FORCNPJ, FORCIDADE, FORESTADO, FORFONE, FORCELULAR ' +
      'FROM CPAFOR ' +
      'ORDER BY FORCODIGO DESC';
    TFDQuery(dbgClientes.DataSource.DataSet).Open;
  end
  else
  begin
    dmConexao.qryClientes.Close;
    dmConexao.qryClientes.SQL.Text :=
      'SELECT FORCODIGO, FORNOME, FORCNPJ, FORCIDADE, FORESTADO, FORFONE, FORCELULAR ' +
      'FROM CPAFOR ' +
      'ORDER BY FORCODIGO DESC';
    dmConexao.qryClientes.Open;
  end;
end;

procedure TfrmPrincipal.CarregarClienteParaFormulario(ACodigo: Integer);
var
  FisJur, Contrib, TipoCat, EmailBanco: string;
begin
  if (ACodigo <= 0) or (not Assigned(dmConexao)) or (not dmConexao.fdConn.Connected) then
    Exit;

  OcultarCampoDdd;

  dmConexao.qryExecutor.Close;
  dmConexao.qryExecutor.SQL.Text :=
    'SELECT FIRST 1 * FROM CPAFOR WHERE FORCODIGO = :COD';
  dmConexao.qryExecutor.ParamByName('COD').DataType := ftInteger;
  dmConexao.qryExecutor.ParamByName('COD').AsInteger := ACodigo;
  dmConexao.qryExecutor.Open;

  if dmConexao.qryExecutor.IsEmpty then
  begin
    dmConexao.qryExecutor.Close;
    Exit;
  end;

  FisJur := UpperCase(Trim(dmConexao.qryExecutor.FieldByName('FORFISJURIDICA').AsString));
  if FisJur = 'F' then
    rgPessoaTipo.ItemIndex := 1
  else if FisJur = 'J' then
    rgPessoaTipo.ItemIndex := 0;

  edtSequencial.Text := IntToStr(dmConexao.qryExecutor.FieldByName('FORCODIGO').AsInteger);
  AplicarMascaraCpfCnpj(dmConexao.qryExecutor.FieldByName('FORCNPJ').AsString);
  cbxUF.Text := dmConexao.qryExecutor.FieldByName('FORESTADO').AsString;
  edtInscRg.Text := dmConexao.qryExecutor.FieldByName('FORIESTADUAL').AsString;
  edtRazaoNome.Text := dmConexao.qryExecutor.FieldByName('FORNOME').AsString;
  edtNomeFantasia.Text := dmConexao.qryExecutor.FieldByName('FORFANTASIA').AsString;
  edtCep.Text := dmConexao.qryExecutor.FieldByName('FORCEP').AsString;
  edtBairro.Text := dmConexao.qryExecutor.FieldByName('FORBAIRRO').AsString;
  edtCodIbge.Text := dmConexao.qryExecutor.FieldByName('FORCODMUNICIPIO').AsString;
  edtCidade.Text := dmConexao.qryExecutor.FieldByName('FORCIDADE').AsString;
  cbxUfEndereco.Text := dmConexao.qryExecutor.FieldByName('FORESTADO').AsString;
  edtEndereco.Text := dmConexao.qryExecutor.FieldByName('FORENDERECO').AsString;
  edtNumero.Text := dmConexao.qryExecutor.FieldByName('FORNUMEROCASA').AsString;
  edtComplemento.Text := dmConexao.qryExecutor.FieldByName('FORCOMPLEMENTOEND').AsString;

  EmailBanco := Trim(dmConexao.qryExecutor.FieldByName('FOREMAIL').AsString);
  if SameText(EmailBanco, 'np') then
  begin
    chkSemEmail.Checked := True;
    AtualizarVisualSemEmail;
  end
  else
  begin
    chkSemEmail.Checked := False;
    edtEmailPrincipal.Font.Color := clWindowText;
    edtEmailPrincipal.Text := EmailBanco;
  end;

  edtNomeContato.Text := dmConexao.qryExecutor.FieldByName('FORCONTATO').AsString;
  edtTelefone.Text := dmConexao.qryExecutor.FieldByName('FORFONE').AsString;
  edtCelular.Text := dmConexao.qryExecutor.FieldByName('FORCELULAR').AsString;

  if not dmConexao.qryExecutor.FieldByName('FORDTCADASTRO').IsNull then
    dtpDataCadastro.Date := dmConexao.qryExecutor.FieldByName('FORDTCADASTRO').AsDateTime;

  Contrib := UpperCase(Trim(dmConexao.qryExecutor.FieldByName('FORCONTRIBUINTEICMS').AsString));
  if Contrib = 'C' then
    rgContribuinte.ItemIndex := 0
  else if Contrib = 'I' then
    rgContribuinte.ItemIndex := 1
  else if Contrib = 'N' then
    rgContribuinte.ItemIndex := 2;

  TipoCat := UpperCase(Trim(dmConexao.qryExecutor.FieldByName('FORTIP').AsString));
  if TipoCat = 'C' then
    rgCategoriaCadastro.ItemIndex := 0
  else if TipoCat = 'F' then
    rgCategoriaCadastro.ItemIndex := 1
  else if TipoCat = 'A' then
    rgCategoriaCadastro.ItemIndex := 3;

  dmConexao.qryExecutor.Close;
end;

procedure TfrmPrincipal.dbgClientesCellClick(Column: TColumn);
var
  Ds: TDataSource;
begin
  Ds := dbgClientes.DataSource;
  if not Assigned(Ds) then
    Ds := dmConexao.dsClientes;

  if Assigned(Ds) and Assigned(Ds.DataSet) and Ds.DataSet.Active and (not Ds.DataSet.IsEmpty) then
    CarregarClienteParaFormulario(Ds.DataSet.FieldByName('FORCODIGO').AsInteger);
end;

procedure TfrmPrincipal.chkSemEmailClick(Sender: TObject);
begin
  AtualizarVisualSemEmail;
end;

procedure TfrmPrincipal.LimparCamposCliente(APerguntarTipo: Boolean);
var
  Resposta: TModalResult;
begin
  OcultarCampoDdd;

  edtSequencial.Clear;
  cbxUF.Text := 'SP';
  edtInscRg.Clear;
  edtRazaoNome.Clear;
  edtNomeFantasia.Clear;
  edtCep.Clear;
  edtBairro.Clear;
  edtCodIbge.Clear;
  edtCidade.Clear;
  cbxUfEndereco.Text := 'SP';
  dtpDataCadastro.Date := Date;
  dtpDataNascimento.Date := Date;
  edtEndereco.Clear;
  edtNumero.Clear;
  edtComplemento.Clear;
  chkSemEmail.Checked := False;
  edtEmailPrincipal.Font.Color := clWindowText;
  edtEmailPrincipal.Clear;
  edtEmailSecundario.Clear;
  edtNomeContato.Clear;
  edtTelefone.Clear;
  edtCelular.Clear;

  if rgCategoriaCadastro.ItemIndex < 0 then
    rgCategoriaCadastro.ItemIndex := 0;

  if APerguntarTipo then
  begin
    Resposta := MessageDlg('O cadastro é de Pessoa Física?' + sLineBreak +
                           'Sim = Física (Não Contribuinte) | Não = Jurídica (Contribuinte)',
                           mtConfirmation, [mbYes, mbNo], 0);
    if Resposta = mrYes then
    begin
      rgPessoaTipo.ItemIndex := 1;     // 1 - Física
      rgContribuinte.ItemIndex := 2;   // 9 - Não Contribuinte
    end
    else
    begin
      rgPessoaTipo.ItemIndex := 0;     // 0 - Jurídica
      rgContribuinte.ItemIndex := 0;   // 1 - Contribuinte
    end;
  end
  else if rgPessoaTipo.ItemIndex < 0 then
    rgPessoaTipo.ItemIndex := 0;

  AplicarMascaraCpfCnpj('');

  if edtCnpjCpf.CanFocus then
    edtCnpjCpf.SetFocus;
end;

procedure TfrmPrincipal.sbtnNovoClienteClick(Sender: TObject);
begin
  LimparCamposCliente(True);
end;

procedure TfrmPrincipal.pnlSalvarClienteClick(Sender: TObject);
begin
  SalvarCliente;
end;

procedure TfrmPrincipal.sbtnCancelarClienteClick(Sender: TObject);
begin
  CancelarCliente;
end;

procedure TfrmPrincipal.pnlExcluirClienteClick(Sender: TObject);
begin
  ExcluirCliente;
end;

procedure TfrmPrincipal.CancelarCliente;
begin
  LimparCamposCliente(False);
end;

procedure TfrmPrincipal.ExcluirCliente;
var
  CodCli: Integer;
begin
  CodCli := StrToIntDef(Trim(edtSequencial.Text), 0);
  if CodCli <= 0 then
  begin
    ExibirErro('Selecione um cliente na grade para excluir.');
    Exit;
  end;

  if (not Assigned(dmConexao)) or (not dmConexao.fdConn.Connected) then
  begin
    ExibirErro('Conexão com o banco não está ativa.');
    Exit;
  end;

  if MessageDlg('Deseja realmente excluir o cadastro código ' + IntToStr(CodCli) + '?', mtConfirmation, [mbYes, mbNo], 0) <> mrYes then
    Exit;

  dmConexao.fdConn.StartTransaction;
  try
    dmConexao.qryExecutor.Close;
    dmConexao.qryExecutor.SQL.Text :=
      'SELECT FIRST 1 1 AS ACHOU FROM MOVDOC WHERE MOVCLIFOR = :COD';
    dmConexao.qryExecutor.ParamByName('COD').DataType := ftInteger;
    dmConexao.qryExecutor.ParamByName('COD').AsInteger := CodCli;
    dmConexao.qryExecutor.Open;

    if not dmConexao.qryExecutor.IsEmpty then
    begin
      dmConexao.qryExecutor.Close;
      ExibirErro('Não é possível excluir este cliente pois ele já possui pedidos vinculados.');
      Exit;
    end;

    dmConexao.qryExecutor.Close;
    dmConexao.qryExecutor.SQL.Text := 'DELETE FROM CPAFOR WHERE FORCODIGO = :COD';
    dmConexao.qryExecutor.ParamByName('COD').DataType := ftInteger;
    dmConexao.qryExecutor.ParamByName('COD').AsInteger := CodCli;
    dmConexao.qryExecutor.ExecSQL;

    dmConexao.fdConn.Commit;
    ShowMessage('Cadastro excluído com sucesso.');
    LimparCamposCliente(False);
    AtualizarGradeClientes;
  except
    on E: Exception do
    begin
      if dmConexao.fdConn.InTransaction then
        dmConexao.fdConn.Rollback;
      ExibirErro('Erro ao excluir cliente: ' + E.Message);
    end;
  end;
end;

procedure TfrmPrincipal.SalvarCliente;
var
  CodCli: Integer;
  EhNovo: Boolean;
  FisJurStr, ContribStr, TipoCatStr, EmailStr, UfStr: string;
begin
  if (not Assigned(dmConexao)) or (not dmConexao.fdConn.Connected) then
  begin
    ExibirErro('Conexão com o banco não está ativa.');
    Exit;
  end;

  if SomenteDigitos(edtCnpjCpf.Text) = '' then
  begin
    ExibirErro('Informe o CNPJ / CPF.');
    if edtCnpjCpf.CanFocus then
      edtCnpjCpf.SetFocus;
    Exit;
  end;

  UfStr := Trim(cbxUF.Text);
  if UfStr = '' then
    UfStr := Trim(cbxUfEndereco.Text);
  if UfStr = '' then
  begin
    ExibirErro('Informe a UF.');
    if cbxUF.CanFocus then
      cbxUF.SetFocus;
    Exit;
  end;

  if Trim(edtRazaoNome.Text) = '' then
  begin
    ExibirErro('Informe a Razão Social / Nome.');
    if edtRazaoNome.CanFocus then
      edtRazaoNome.SetFocus;
    Exit;
  end;

  if SomenteDigitos(edtCep.Text) = '' then
  begin
    ExibirErro('Informe o CEP.');
    if edtCep.CanFocus then
      edtCep.SetFocus;
    Exit;
  end;

  if Trim(edtBairro.Text) = '' then
  begin
    ExibirErro('Informe o Bairro.');
    if edtBairro.CanFocus then
      edtBairro.SetFocus;
    Exit;
  end;

  if SomenteDigitos(edtCodIbge.Text) = '' then
  begin
    ExibirErro('Informe o Código IBGE da Cidade.');
    if edtCodIbge.CanFocus then
      edtCodIbge.SetFocus;
    Exit;
  end;

  if Trim(edtCidade.Text) = '' then
  begin
    ExibirErro('Informe a Cidade.');
    if edtCidade.CanFocus then
      edtCidade.SetFocus;
    Exit;
  end;

  if Trim(edtEndereco.Text) = '' then
  begin
    ExibirErro('Informe o Endereço.');
    if edtEndereco.CanFocus then
      edtEndereco.SetFocus;
    Exit;
  end;

  if Trim(edtNumero.Text) = '' then
  begin
    ExibirErro('Informe o Número.');
    if edtNumero.CanFocus then
      edtNumero.SetFocus;
    Exit;
  end;

  if chkSemEmail.Checked then
  begin
    AtualizarVisualSemEmail;
    EmailStr := 'np';
  end
  else
    EmailStr := Trim(edtEmailPrincipal.Text);

  if EmailStr = '' then
  begin
    ExibirErro('Informe o E-mail Principal ou marque "Não possui e-mail".');
    if edtEmailPrincipal.CanFocus then
      edtEmailPrincipal.SetFocus;
    Exit;
  end;

  if Trim(edtNomeContato.Text) = '' then
  begin
    ExibirErro('Informe o Nome do Contato.');
    if edtNomeContato.CanFocus then
      edtNomeContato.SetFocus;
    Exit;
  end;

  if SomenteDigitos(edtTelefone.Text) = '' then
  begin
    ExibirErro('Informe o Telefone Principal.');
    if edtTelefone.CanFocus then
      edtTelefone.SetFocus;
    Exit;
  end;

  if SomenteDigitos(edtCelular.Text) = '' then
  begin
    ExibirErro('Informe o Celular (WhatsApp).');
    if edtCelular.CanFocus then
      edtCelular.SetFocus;
    Exit;
  end;

  if rgPessoaTipo.ItemIndex = 1 then
    FisJurStr := 'F'
  else
    FisJurStr := 'J';

  case rgContribuinte.ItemIndex of
    0: ContribStr := 'C';
    1: ContribStr := 'I';
  else
    ContribStr := 'N';
  end;

  case rgCategoriaCadastro.ItemIndex of
    1: TipoCatStr := 'F';
    3: TipoCatStr := 'A';
  else
    TipoCatStr := 'C';
  end;

  CodCli := StrToIntDef(Trim(edtSequencial.Text), 0);
  EhNovo := CodCli <= 0;

  dmConexao.fdConn.StartTransaction;
  try
    if EhNovo then
    begin
      dmConexao.qryExecutor.Close;
      dmConexao.qryExecutor.SQL.Text := 'SELECT COALESCE(MAX(FORCODIGO), 0) + 1 AS PROX FROM CPAFOR';
      dmConexao.qryExecutor.Open;
      CodCli := dmConexao.qryExecutor.FieldByName('PROX').AsInteger;
      dmConexao.qryExecutor.Close;

      dmConexao.qryExecutor.SQL.Text :=
        'INSERT INTO CPAFOR (' +
        '  FORCODIGO, FORCNPJ, FORESTADO, FORIESTADUAL, FORFISJURIDICA, ' +
        '  FORCONTRIBUINTEICMS, FORTIP, FORNOME, FORFANTASIA, FORCEP, ' +
        '  FORBAIRRO, FORCODMUNICIPIO, FORCIDADE, FORDTCADASTRO, FORENDERECO, ' +
        '  FORNUMEROCASA, FORCOMPLEMENTOEND, FOREMAIL, FORCONTATO, ' +
        '  FORFONE, FORCELULAR' +
        ') VALUES (' +
        '  :FORCODIGO, :FORCNPJ, :FORESTADO, :FORIESTADUAL, :FORFISJURIDICA, ' +
        '  :FORCONTRIBUINTEICMS, :FORTIP, :FORNOME, :FORFANTASIA, :FORCEP, ' +
        '  :FORBAIRRO, :FORCODMUNICIPIO, :FORCIDADE, :FORDTCADASTRO, :FORENDERECO, ' +
        '  :FORNUMEROCASA, :FORCOMPLEMENTOEND, :FOREMAIL, :FORCONTATO, ' +
        '  :FORFONE, :FORCELULAR' +
        ')';
    end
    else
    begin
      dmConexao.qryExecutor.SQL.Text :=
        'UPDATE CPAFOR SET ' +
        '  FORCNPJ = :FORCNPJ, FORESTADO = :FORESTADO, FORIESTADUAL = :FORIESTADUAL, ' +
        '  FORFISJURIDICA = :FORFISJURIDICA, FORCONTRIBUINTEICMS = :FORCONTRIBUINTEICMS, ' +
        '  FORTIP = :FORTIP, FORNOME = :FORNOME, FORFANTASIA = :FORFANTASIA, ' +
        '  FORCEP = :FORCEP, FORBAIRRO = :FORBAIRRO, FORCODMUNICIPIO = :FORCODMUNICIPIO, ' +
        '  FORCIDADE = :FORCIDADE, FORENDERECO = :FORENDERECO, ' +
        '  FORNUMEROCASA = :FORNUMEROCASA, FORCOMPLEMENTOEND = :FORCOMPLEMENTOEND, ' +
        '  FOREMAIL = :FOREMAIL, FORCONTATO = :FORCONTATO, ' +
        '  FORFONE = :FORFONE, FORCELULAR = :FORCELULAR ' +
        'WHERE FORCODIGO = :FORCODIGO';
    end;

    dmConexao.qryExecutor.ParamByName('FORCODIGO').AsInteger := CodCli;
    dmConexao.qryExecutor.ParamByName('FORCNPJ').AsString := SomenteDigitos(edtCnpjCpf.Text);
    dmConexao.qryExecutor.ParamByName('FORESTADO').AsString := UfStr;
    dmConexao.qryExecutor.ParamByName('FORIESTADUAL').AsString := Trim(edtInscRg.Text);
    dmConexao.qryExecutor.ParamByName('FORFISJURIDICA').AsString := FisJurStr;
    dmConexao.qryExecutor.ParamByName('FORCONTRIBUINTEICMS').AsString := ContribStr;
    dmConexao.qryExecutor.ParamByName('FORTIP').AsString := TipoCatStr;
    dmConexao.qryExecutor.ParamByName('FORNOME').AsString := Trim(edtRazaoNome.Text);
    dmConexao.qryExecutor.ParamByName('FORFANTASIA').AsString := Trim(edtNomeFantasia.Text);
    dmConexao.qryExecutor.ParamByName('FORCEP').AsString := Trim(edtCep.Text);
    dmConexao.qryExecutor.ParamByName('FORBAIRRO').AsString := Trim(edtBairro.Text);
    dmConexao.qryExecutor.ParamByName('FORCODMUNICIPIO').DataType := ftInteger;
    dmConexao.qryExecutor.ParamByName('FORCODMUNICIPIO').AsInteger := StrToIntDef(SomenteDigitos(edtCodIbge.Text), 0);
    dmConexao.qryExecutor.ParamByName('FORCIDADE').AsString := Trim(edtCidade.Text);
    if EhNovo then
      dmConexao.qryExecutor.ParamByName('FORDTCADASTRO').AsDate := dtpDataCadastro.Date;
    dmConexao.qryExecutor.ParamByName('FORENDERECO').AsString := Trim(edtEndereco.Text);
    dmConexao.qryExecutor.ParamByName('FORNUMEROCASA').AsString := Trim(edtNumero.Text);
    dmConexao.qryExecutor.ParamByName('FORCOMPLEMENTOEND').AsString := Trim(edtComplemento.Text);
    dmConexao.qryExecutor.ParamByName('FOREMAIL').AsString := EmailStr;
    dmConexao.qryExecutor.ParamByName('FORCONTATO').AsString := Trim(edtNomeContato.Text);
    dmConexao.qryExecutor.ParamByName('FORFONE').AsString := Trim(edtTelefone.Text);
    dmConexao.qryExecutor.ParamByName('FORCELULAR').AsString := SomenteDigitos(edtCelular.Text);
    dmConexao.qryExecutor.ExecSQL;

    dmConexao.fdConn.Commit;

    edtSequencial.Text := IntToStr(CodCli);
    ShowMessage('Cadastro ' + IntToStr(CodCli) + ' salvo com sucesso!');
    AtualizarGradeClientes;
  except
    on E: Exception do
    begin
      if dmConexao.fdConn.InTransaction then
        dmConexao.fdConn.Rollback;
      ExibirErro('Erro ao salvar cliente: ' + E.Message);
    end;
  end;
end;

function TfrmPrincipal.CorGrupoPorIndice(AIndice: Integer; ASelecionado: Boolean): TColor;
begin
  if ASelecionado then
    Result := $000046B8 // tom mais escuro quando o grupo está selecionado
  else
    Result := $000066FF; // cor padrão solicitada
end;

procedure TfrmPrincipal.FormMouseWheel(Sender: TObject; Shift: TShiftState;
  WheelDelta: Integer; MousePos: TPoint; var Handled: Boolean);
var
  CtrlAtCursor: TWinControl;
  Linhas: Integer;
begin
  CtrlAtCursor := FindVCLWindow(MousePos);
  if CtrlAtCursor = nil then
    Exit;

  Linhas := 3; // quantas linhas rola por "clique" da roda

  // 1) Se o mouse estiver em cima do TScrollBox de grupos (ou em algum painel filho dele)
  if (CtrlAtCursor = sbxGrupoProdutos) or sbxGrupoProdutos.ContainsControl(CtrlAtCursor) then
  begin
    sbxGrupoProdutos.VertScrollBar.Position :=
      sbxGrupoProdutos.VertScrollBar.Position - (Sign(WheelDelta) * 40);
    Handled := True;
    Exit;
  end;

  // 2) Se o mouse estiver em cima de um TDBGrid (dbgCatalogoProdutos, dbgItensPedido, dbgClientes)
  if CtrlAtCursor is TDBGrid then
  begin
    if Assigned(TDBGrid(CtrlAtCursor).DataSource) and
       Assigned(TDBGrid(CtrlAtCursor).DataSource.DataSet) and
       TDBGrid(CtrlAtCursor).DataSource.DataSet.Active then
    begin
      if not TDBGrid(CtrlAtCursor).Focused then
        TDBGrid(CtrlAtCursor).SetFocus;

      if WheelDelta > 0 then
        TDBGrid(CtrlAtCursor).DataSource.DataSet.MoveBy(-Linhas)
      else
        TDBGrid(CtrlAtCursor).DataSource.DataSet.MoveBy(Linhas);

      Handled := True;
    end;
  end;
end;

procedure TfrmPrincipal.DestacarBotaoGrupo(ACodGrupo: Integer);
var
  I, IndiceCor: Integer;
  Ctrl: TControl;
  PainelBotao: TPanel;
begin
  FGrupoSelecionado := ACodGrupo;
  IndiceCor := 0;

  for I := 0 to sbxGrupoProdutos.ControlCount - 1 do
  begin
    Ctrl := sbxGrupoProdutos.Controls[I];
    if Ctrl is TPanel then
    begin
      PainelBotao := TPanel(Ctrl);
      PainelBotao.ParentBackground := False;
      PainelBotao.Color := CorGrupoPorIndice(IndiceCor, PainelBotao.Tag = ACodGrupo);
      Inc(IndiceCor);
    end;
  end;
end;

procedure TfrmPrincipal.FormatarCamposMoeda;
var
  Campo: TField;
begin
  if Assigned(dmConexao) then
  begin
    if dmConexao.qryProdutos.Active then
    begin
      Campo := dmConexao.qryProdutos.FindField('PROVAL');
      if (Campo <> nil) and (Campo is TNumericField) then
        TNumericField(Campo).DisplayFormat := 'R$ #,##0.00';
    end;

    if dmConexao.mtItensPedido.Active then
    begin
      Campo := dmConexao.mtItensPedido.FindField('ITEMVALORUNIT');
      if (Campo <> nil) and (Campo is TNumericField) then
        TNumericField(Campo).DisplayFormat := 'R$ #,##0.00';

      Campo := dmConexao.mtItensPedido.FindField('ITEMVALOR');
      if (Campo <> nil) and (Campo is TNumericField) then
        TNumericField(Campo).DisplayFormat := 'R$ #,##0.00';
    end;
  end;
end;

procedure TfrmPrincipal.PrepararTabelaItensPedido;
begin
  if not Assigned(dmConexao) then
    Exit;

  dmConexao.mtItensPedido.Close;
  dmConexao.mtItensPedido.FieldDefs.Clear;
  dmConexao.mtItensPedido.FieldDefs.Add('ITEMSEQUENCIAL', ftInteger);
  dmConexao.mtItensPedido.FieldDefs.Add('ITEMPRODUTO', ftInteger);
  dmConexao.mtItensPedido.FieldDefs.Add('ITEMDESCRICAO', ftString, 100);
  dmConexao.mtItensPedido.FieldDefs.Add('ITEMQUANTIA', ftFloat);
  dmConexao.mtItensPedido.FieldDefs.Add('ITEMVALORUNIT', ftFloat);
  dmConexao.mtItensPedido.FieldDefs.Add('ITEMVALOR', ftFloat);
  dmConexao.mtItensPedido.CreateDataSet;
  dmConexao.mtItensPedido.Open;

  FormatarCamposMoeda;
  AtualizarTotalPedido;
end;

procedure TfrmPrincipal.AtualizarTotalPedido;
var
  Total: Double;
  Bm: TBookmark;
begin
  Total := 0;
  if Assigned(dmConexao) and dmConexao.mtItensPedido.Active and (not dmConexao.mtItensPedido.IsEmpty) then
  begin
    Bm := dmConexao.mtItensPedido.GetBookmark;
    dmConexao.mtItensPedido.DisableControls;
    try
      dmConexao.mtItensPedido.First;
      while not dmConexao.mtItensPedido.Eof do
      begin
        Total := Total + dmConexao.mtItensPedido.FieldByName('ITEMVALOR').AsFloat;
        dmConexao.mtItensPedido.Next;
      end;
      if dmConexao.mtItensPedido.BookmarkValid(Bm) then
        dmConexao.mtItensPedido.GotoBookmark(Bm);
    finally
      dmConexao.mtItensPedido.FreeBookmark(Bm);
      dmConexao.mtItensPedido.EnableControls;
    end;
  end;

  lblValorTotal.Caption := FormatFloat('R$ #,##0.00', Total);
end;

procedure TfrmPrincipal.ReordenarSequencialItens;
var
  Seq: Integer;
begin
  if not Assigned(dmConexao) then
    Exit;

  Seq := 1;
  dmConexao.mtItensPedido.DisableControls;
  try
    dmConexao.mtItensPedido.First;
    while not dmConexao.mtItensPedido.Eof do
    begin
      dmConexao.mtItensPedido.Edit;
      dmConexao.mtItensPedido.FieldByName('ITEMSEQUENCIAL').AsInteger := Seq;
      dmConexao.mtItensPedido.Post;
      Inc(Seq);
      dmConexao.mtItensPedido.Next;
    end;
  finally
    dmConexao.mtItensPedido.EnableControls;
  end;
end;

procedure TfrmPrincipal.sbtnMaisQuantidadeClick(Sender: TObject);
var
  Qtd: Double;
begin
  Qtd := StrToFloatDef(edtQuantidade.Text, 1);
  if Qtd < 1 then
    Qtd := 1
  else
    Qtd := Qtd + 1;
  edtQuantidade.Text := FloatToStr(Qtd);
end;

procedure TfrmPrincipal.sbtnMenosQuantidadeClick(Sender: TObject);
var
  Qtd: Double;
begin
  Qtd := StrToFloatDef(edtQuantidade.Text, 1);
  if Qtd > 1 then
    Qtd := Qtd - 1
  else
    Qtd := 1;
  edtQuantidade.Text := FloatToStr(Qtd);
end;

procedure TfrmPrincipal.pnlAddItemClick(Sender: TObject);
var
  CodProd: Integer;
  DescProd: string;
  Qtd, Unitario, NovaQtd, TotalItem: Double;
  AchouProduto, JaNaGrade: Boolean;
begin
  if not Assigned(dmConexao) then
    Exit;

  Qtd := StrToFloatDef(edtQuantidade.Text, 1);
  if Qtd <= 0 then
    Qtd := 1;

  Unitario := 0;
  DescProd := '';
  AchouProduto := False;
  CodProd := StrToIntDef(Trim(edtCodigoProduto.Text), 0);

  if CodProd > 0 then
  begin
    dmConexao.qryExecutor.Close;
    dmConexao.qryExecutor.SQL.Text :=
      'SELECT PROCOD, PRODES, PROVAL ' +
      'FROM PRODUTOS ' +
      'WHERE PROCOD = :COD ' +
      '  AND PROATIVO = ''A''';
    dmConexao.qryExecutor.ParamByName('COD').DataType := ftInteger;
    dmConexao.qryExecutor.ParamByName('COD').AsInteger := CodProd;
    dmConexao.qryExecutor.Open;

    if not dmConexao.qryExecutor.IsEmpty then
    begin
      CodProd := dmConexao.qryExecutor.FieldByName('PROCOD').AsInteger;
      DescProd := dmConexao.qryExecutor.FieldByName('PRODES').AsString;
      Unitario := dmConexao.qryExecutor.FieldByName('PROVAL').AsFloat;
      AchouProduto := True;
    end;
    dmConexao.qryExecutor.Close;
  end
  else if dmConexao.qryProdutos.Active and (not dmConexao.qryProdutos.IsEmpty) then
  begin
    CodProd := dmConexao.qryProdutos.FieldByName('PROCOD').AsInteger;
    DescProd := dmConexao.qryProdutos.FieldByName('PRODES').AsString;
    Unitario := dmConexao.qryProdutos.FieldByName('PROVAL').AsFloat;
    AchouProduto := True;
  end;

  if not AchouProduto then
  begin
    ExibirErro('Selecione um produto na lista ou digite um código válido.');
    Exit;
  end;

  JaNaGrade := False;
  dmConexao.mtItensPedido.DisableControls;
  try
    dmConexao.mtItensPedido.First;
    while not dmConexao.mtItensPedido.Eof do
    begin
      if dmConexao.mtItensPedido.FieldByName('ITEMPRODUTO').AsInteger = CodProd then
      begin
        NovaQtd := dmConexao.mtItensPedido.FieldByName('ITEMQUANTIA').AsFloat + Qtd;
        TotalItem := RoundTo(NovaQtd * Unitario, -2);

        dmConexao.mtItensPedido.Edit;
        dmConexao.mtItensPedido.FieldByName('ITEMQUANTIA').AsFloat := NovaQtd;
        dmConexao.mtItensPedido.FieldByName('ITEMVALORUNIT').AsFloat := Unitario;
        dmConexao.mtItensPedido.FieldByName('ITEMVALOR').AsFloat := TotalItem;
        dmConexao.mtItensPedido.Post;

        JaNaGrade := True;
        Break;
      end;
      dmConexao.mtItensPedido.Next;
    end;
  finally
    dmConexao.mtItensPedido.EnableControls;
  end;

  if not JaNaGrade then
  begin
    TotalItem := RoundTo(Qtd * Unitario, -2);
    dmConexao.mtItensPedido.Append;
    dmConexao.mtItensPedido.FieldByName('ITEMSEQUENCIAL').AsInteger := dmConexao.mtItensPedido.RecordCount + 1;
    dmConexao.mtItensPedido.FieldByName('ITEMPRODUTO').AsInteger := CodProd;
    dmConexao.mtItensPedido.FieldByName('ITEMDESCRICAO').AsString := DescProd;
    dmConexao.mtItensPedido.FieldByName('ITEMQUANTIA').AsFloat := Qtd;
    dmConexao.mtItensPedido.FieldByName('ITEMVALORUNIT').AsFloat := Unitario;
    dmConexao.mtItensPedido.FieldByName('ITEMVALOR').AsFloat := TotalItem;
    dmConexao.mtItensPedido.Post;
  end;

  FormatarCamposMoeda;
  edtCodigoProduto.Clear;
  edtQuantidade.Text := '1';
  AtualizarTotalPedido;
end;

procedure TfrmPrincipal.pnlExcluirItemClick(Sender: TObject);
begin
  if (not Assigned(dmConexao)) or (not dmConexao.mtItensPedido.Active) or dmConexao.mtItensPedido.IsEmpty then
    Exit;

  dmConexao.mtItensPedido.Delete;
  ReordenarSequencialItens;
  AtualizarTotalPedido;
end;

procedure TfrmPrincipal.imgCarrinhoClick(Sender: TObject);
begin
  SelecionarItem(1);
end;

procedure TfrmPrincipal.imgClientesClick(Sender: TObject);
begin
  SelecionarItem(2);
end;

procedure TfrmPrincipal.lblClientesClick(Sender: TObject);
begin
  SelecionarItem(2);
end;

procedure TfrmPrincipal.lblClientesMouseEnter(Sender: TObject);
begin
  AtualizarHover(2);
end;

procedure TfrmPrincipal.lblClientesMouseLeave(Sender: TObject);
begin
  AtualizarHover(0);
end;

procedure TfrmPrincipal.lblPedidoVendaClick(Sender: TObject);
begin
  SelecionarItem(1);
end;

procedure TfrmPrincipal.lblPedidoVendaMouseEnter(Sender: TObject);
begin
  AtualizarHover(1);
end;

procedure TfrmPrincipal.lblPedidoVendaMouseLeave(Sender: TObject);
begin
  AtualizarHover(0);
end;

procedure TfrmPrincipal.pnlClientesClick(Sender: TObject);
begin
  SelecionarItem(2);
end;

procedure TfrmPrincipal.pnlClientesMouseEnter(Sender: TObject);
begin
  AtualizarHover(2);
end;

procedure TfrmPrincipal.pnlClientesMouseLeave(Sender: TObject);
begin
  AtualizarHover(0);
end;

procedure TfrmPrincipal.pnlLinhaClientesMouseEnter(Sender: TObject);
begin
  AtualizarHover(2);
end;

procedure TfrmPrincipal.pnlLinhaClientesMouseLeave(Sender: TObject);
begin
  AtualizarHover(0);
end;

procedure TfrmPrincipal.pnlLinhaPedidoMouseEnter(Sender: TObject);
begin
  AtualizarHover(1);
end;

procedure TfrmPrincipal.pnlLinhaPedidoMouseLeave(Sender: TObject);
begin
  AtualizarHover(0);
end;

procedure TfrmPrincipal.pnlMenuMouseLeave(Sender: TObject);
begin
  AtualizarHover(0);
end;

procedure TfrmPrincipal.pnlPedidoVendaClick(Sender: TObject);
begin
  SelecionarItem(1);
end;

procedure TfrmPrincipal.pnlPedidoVendaMouseEnter(Sender: TObject);
begin
  AtualizarHover(1);
end;

procedure TfrmPrincipal.pnlPedidoVendaMouseLeave(Sender: TObject);
begin
  AtualizarHover(0);
end;

procedure TfrmPrincipal.SelecionarItem(AItem: Integer);
const
  CCorMenuNormal = $00424444;   // #444442
  CCorItemAtivo  = $00323432;   // cinza escuro para item selecionado
begin
  FItemSelecionado := AItem;

  pnlPedidoVenda.Color := CCorMenuNormal;
  pnlClientes.Color    := CCorMenuNormal;

  if AItem = 1 then
  begin
    pnlPedidoVenda.Color := CCorItemAtivo;
    cardTelas.ActiveCard := cardPedidoDeVenda;
    CarregarCombosPedido;
  end
  else if AItem = 2 then
  begin
    pnlClientes.Color := CCorItemAtivo;
    cardTelas.ActiveCard := cardClientesFornecedores;
    OcultarCampoDdd;
    AtualizarGradeClientes;
  end;
end;

procedure TfrmPrincipal.AtualizarHover(AItem: Integer);
begin
  FHoveredItem := AItem;
  tmrHover.Enabled := True;
end;

procedure TfrmPrincipal.tmrHoverTimer(Sender: TObject);
const
  LPasso = 14;
var
  LAlvoPedido, LAlvoClientes: Integer;
  LFimAnimacao: Boolean;
begin
  if FHoveredItem = 1 then
    LAlvoPedido := lblPedidoVenda.Width
  else
    LAlvoPedido := 0;

  if FHoveredItem = 2 then
    LAlvoClientes := lblClientes.Width
  else
    LAlvoClientes := 0;

  LFimAnimacao := True;

  if pnlLinhaPedido.Width < LAlvoPedido then
  begin
    pnlLinhaPedido.Width := Min(LAlvoPedido, pnlLinhaPedido.Width + LPasso);
    LFimAnimacao := False;
  end
  else if pnlLinhaPedido.Width > LAlvoPedido then
  begin
    pnlLinhaPedido.Width := Max(LAlvoPedido, pnlLinhaPedido.Width - LPasso);
    LFimAnimacao := False;
  end;

  if pnlLinhaClientes.Width < LAlvoClientes then
  begin
    pnlLinhaClientes.Width := Min(LAlvoClientes, pnlLinhaClientes.Width + LPasso);
    LFimAnimacao := False;
  end
  else if pnlLinhaClientes.Width > LAlvoClientes then
  begin
    pnlLinhaClientes.Width := Max(LAlvoClientes, pnlLinhaClientes.Width - LPasso);
    LFimAnimacao := False;
  end;

  if LFimAnimacao then
    tmrHover.Enabled := False;
end;

procedure TfrmPrincipal.CarregarGruposProdutos;
var
  PainelBtn: TPanel;
  TopAtual, IndiceCor: Integer;
begin
  if (not Assigned(dmConexao)) or (not dmConexao.fdConn.Connected) then
    Exit;

  while sbxGrupoProdutos.ControlCount > 0 do
    sbxGrupoProdutos.Controls[0].Free;

  dmConexao.qryGrupos.Close;
  dmConexao.qryGrupos.SQL.Text :=
    'SELECT DISTINCT G.GRUPOCHAVE, G.GRUPODESCRICAO ' +
    'FROM GRUPOPROD G ' +
    'INNER JOIN PRODUTOS P ON P.PROGRU = G.GRUPOCHAVE ' +
    'WHERE P.PROATIVO = ''A'' ' +
    'ORDER BY G.GRUPODESCRICAO';
  dmConexao.qryGrupos.Open;

  TopAtual := 8;
  IndiceCor := 0;
  dmConexao.qryGrupos.First;
  while not dmConexao.qryGrupos.Eof do
  begin
    PainelBtn := TPanel.Create(sbxGrupoProdutos);
    PainelBtn.Parent := sbxGrupoProdutos;
    PainelBtn.ParentBackground := False;
    PainelBtn.BevelOuter := bvNone;
    PainelBtn.Tag := dmConexao.qryGrupos.FieldByName('GRUPOCHAVE').AsInteger;
    PainelBtn.Caption := dmConexao.qryGrupos.FieldByName('GRUPODESCRICAO').AsString;
    PainelBtn.Color := CorGrupoPorIndice(IndiceCor, PainelBtn.Tag = FGrupoSelecionado);
    PainelBtn.Font.Color := clWhite;
    PainelBtn.Font.Name := 'Segoe UI';
    PainelBtn.Font.Size := 9;
    PainelBtn.Font.Style := [fsBold];
    PainelBtn.Cursor := crHandPoint;
    PainelBtn.Left := 8;
    PainelBtn.Top := TopAtual;
    PainelBtn.Width := sbxGrupoProdutos.ClientWidth - 16;
    PainelBtn.Height := 40;
    PainelBtn.Anchors := [akLeft, akTop, akRight];
    PainelBtn.OnClick := GrupoBotaoClick;

    TopAtual := TopAtual + PainelBtn.Height + 6;
    Inc(IndiceCor);
    dmConexao.qryGrupos.Next;
  end;
end;

procedure TfrmPrincipal.GrupoBotaoClick(Sender: TObject);
var
  CodGrupo: Integer;
begin
  if not Assigned(dmConexao) then
    Exit;

  if Sender is TPanel then
    CodGrupo := TPanel(Sender).Tag
  else if Sender is TSpeedButton then
    CodGrupo := TSpeedButton(Sender).Tag
  else
    Exit;

  DestacarBotaoGrupo(CodGrupo);

  dmConexao.qryProdutos.Close;
  dmConexao.qryProdutos.SQL.Text :=
    'SELECT PROCOD, PRODES, PROVAL ' +
    'FROM PRODUTOS ' +
    'WHERE PROGRU = :GRUPO ' +
    '  AND PROATIVO = ''A'' ' +
    'ORDER BY PRODES';
  dmConexao.qryProdutos.ParamByName('GRUPO').DataType := ftInteger;
  dmConexao.qryProdutos.ParamByName('GRUPO').AsInteger := CodGrupo;
  dmConexao.qryProdutos.Open;

  FormatarCamposMoeda;
end;

end.
