unit uDMConexao;

interface

uses
  System.SysUtils, System.Classes, FireDAC.Stan.Intf, FireDAC.Stan.Option,
  FireDAC.Stan.Error, FireDAC.UI.Intf, FireDAC.Phys.Intf, FireDAC.Stan.Def,
  FireDAC.Stan.Pool, FireDAC.Stan.Async, FireDAC.Phys, FireDAC.Phys.FBDef,
  FireDAC.VCLUI.Wait, FireDAC.Comp.UI, FireDAC.Phys.IBBase, FireDAC.Phys.FB,
  System.IniFiles, Data.DB, FireDAC.Comp.Client, FireDAC.Stan.Param,
  FireDAC.DatS, FireDAC.DApt.Intf, FireDAC.DApt, FireDAC.Comp.DataSet,
  FireDAC.Stan.StorageBin;

type
  TdmConexao = class(TDataModule)
    fdConn: TFDConnection;
    fbDriver: TFDPhysFBDriverLink;
    FDGUIxWaitCursor1: TFDGUIxWaitCursor;
    qryClientes: TFDQuery;
    qryPedidos: TFDQuery;
    dsClientes: TDataSource;
    dsPedidos: TDataSource;
    qryGrupos: TFDQuery;
    qryProdutos: TFDQuery;
    dsGrupos: TDataSource;
    dsProdutos: TDataSource;
    qryExecutor: TFDQuery;
    dsItensPedido: TDataSource;
    dsExecutor: TDataSource;
    mtItensPedido: TFDMemTable;
    mtItensPedidoITEMSEQUENCIAL: TIntegerField;
    mtItensPedidoITEMPRODUTO: TIntegerField;
    mtItensPedidoITEMDESCRICAO: TStringField;
    mtItensPedidoITEMQUANTIA: TFloatField;
    mtItensPedidoITEMVALORUNIT: TFloatField;
    mtItensPedidoITEMVALOR: TFloatField;
    procedure DataModuleCreate(Sender: TObject);
  private
    { Private declarations }
    FEmpresa, FUsuario: Integer;
  public
    { Public declarations }
    property Empresa: Integer read FEmpresa;
    property Usuario: Integer read FUsuario;
  end;

var
  dmConexao: TdmConexao;

implementation

{%CLASSGROUP 'Vcl.Controls.TControl'}

{$R *.dfm}

procedure TdmConexao.DataModuleCreate(Sender: TObject);
var
  LIni: TIniFile;
  LCaminhoIni, LBanco, LVendorLib, LUsuario, LSenha, LDialeto, LCharset: string;
begin
  LCaminhoIni := ExtractFilePath(ParamStr(0)) + 'config.ini';

  if not FileExists(LCaminhoIni) then
    raise Exception.Create('Arquivo config.ini não encontrado em: ' + LCaminhoIni);

  LIni := TIniFile.Create(LCaminhoIni);
  try
    LBanco := LIni.ReadString('DBConfig', 'Banco', '');
    LVendorLib := LIni.ReadString('DBConfig', 'VendorLib', '');
    LDialeto := LIni.ReadString('DBConfig', 'SQLDialect', '');
    LCharset := LIni.ReadString('DBConfig', 'Charset', '');
    LUsuario := LIni.ReadString('DBConfig', 'UsuarioBanco', '');
    LSenha := LIni.ReadString('DBConfig', 'SenhaBanco', '');
    FEmpresa := LIni.ReadInteger('Pedido', 'Empresa', 1);
    FUsuario := LIni.ReadInteger('Pedido', 'Usuario', 1);
  finally
    LIni.Free;
  end;

  fbDriver.VendorLib := LVendorLib;

  fdConn.Params.Clear;
  fdConn.DriverName := 'FB';
  fdConn.Params.Values['Database'] := LBanco;
  fdConn.Params.Values['User_Name'] := LUsuario;
  fdConn.Params.Values['Password'] := LSenha;
  fdConn.Params.Values['SQLDialect'] := LDialeto;
  fdConn.Params.Values['CharacterSet'] := LCharset;

  fdConn.Connected := True;
end;

end.
