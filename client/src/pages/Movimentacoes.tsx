import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Plus, ArrowUp, ArrowDown, Edit2, Loader2, Check, ChevronsUpDown } from "lucide-react";
import { toast } from "sonner";
import { useState, useMemo } from "react";
import { cn } from "@/lib/utils";

const MOTIVOS: Record<string, string[]> = {
  entrada: ["Compra", "Devolução", "Ajuste de Estoque"],
  saida: ["Uso", "Dano", "Perda", "Descarte", "Ajuste de Estoque"],
  ajuste: ["Inventário", "Correção", "Auditoria"],
};

// Lista de funcionários fornecida (ordenada alfabeticamente)
const FUNCIONARIOS = [
  "ADAUTO OSANO DOS SANTOS FILHO",
  "ADRIANO CESAR SILVA",
  "ALESSANDRO MOREIRA LOPES",
  "ALEX BASTOS DE SOUZA FREIRE",
  "ALEXANDRE DE OLIVEIRA",
  "ANDERSON ALLAN DE OLIVEIRA",
  "ANDRE LUIS RODRIGUES",
  "ANDREW VINICIUS SUZANO ALEXANDRE",
  "ANGELO DA SILVA VIANA",
  "ANTONIO EDVALDO PEREIRA",
  "BRUNO RAPHAEL ALCIDES BIZERRA",
  "CARLOS HENRIQUE FERREIRA DE SOUZA",
  "CARLOS HENRIQUE OLIVEIRA DOS SANTOS",
  "CILAS DE REZENDE DE SOUZA",
  "DANIEL DO NASCIMENTO SILVA",
  "DANIEL MARTINS DA SILVA FILHO",
  "DANIEL TELES PEREIRA",
  "DANIELA DOS SANTOS SABINO",
  "DAVI BATISTA DE OLIVEIRA",
  "DIEGO CORDEIRO PINHO",
  "DIEGO FURTADO DA FONSECA",
  "EDER HORBACH HERTER",
  "FABIANA VIEIRA DE LIMA",
  "FABIO SANTOS DA ROSA",
  "FABRICIO GARCIA BARBOSA",
  "FLAVIO NOBRE MOREIRA",
  "GABRIEL FALCAO DOS SANTOS",
  "GEILSON FIRMINO PEREIRA",
  "GEOVANNA CARDOSO GUILHERME",
  "GILBERTO TEIXEIRA GOMES DE REIS",
  "GILSON THOMAZ DOS SANTOS",
  "IURI DE SOUSA BRITO",
  "JAQUELINE MOURA DE SOUZA PAZ",
  "JEAN CLAUDIO PEREIRA DA SILVA",
  "JEAN PEREIRA GRANGEIRO",
  "JOAO BATISTA BENEDITO FREITAS",
  "JOAO MARCELO SILVA",
  "JOEL DO NASCIMENTO SILVA",
  "JOSE CARLOS DA SILVA",
  "JUNIOR GALDINO DE SOUZA",
  "LOHAM DA SILVA MEIRELES GRADES",
  "LUIS OTAVIO SANTOS FERRAZ",
  "MANOEL PEREIRA CRUZ",
  "MARCIA DE OLIVEIRA FERREIRA",
  "MARCO AURELIO JERONIMO LOPES",
  "MATHEUS DE PAULA RODRIGUES DE FREITAS",
  "MATHEUS HENRIQUE GONCALVES DE MIRANDA",
  "MAYARA DE OLIVEIRA SEABRA",
  "NORBERTO BARBOSA DE FIGUEIREDO",
  "OSEIAS RANGEL ANTONIO",
  "PAULO HENRIQUE DA SILVA MAIS OUTRO",
  "PEDRO HENRIQUE MACHADO PINTO",
  "PRISCILLA DA CUNHA DO VAL",
  "RAFAEL DE SOUZA CONCEICAO",
  "ROBERTO SILVA DOS SANTOS",
  "ROBSON TAVARES GOMES",
  "RODRIGO DA SILVA DE SANTANA",
  "RODRIGO RAMOS MELEN",
  "RONALDO ASSUNCAO MEDEIROS",
  "RONAN FERREIRA GONCALVES",
  "SANDRO FERREIRA DA SILVA",
  "SILLAS GABRIEL SANTOS MARTINS",
  "SILVIO JORGE COSTA ANDRADE",
  "THIAGO DE FREITAS TEIXEIRA",
  "VAGNERGREISSON JUVENCIO DUARTE",
  "VANDERSON DE OLIVEIRA PROCOPIO",
  "VITOR LOPES TEIXEIRA DA SILVA",
  "WAGNER DE PAULO LINO",
  "WAGNER LEANDRO BATISTA DE MATTOS",
  "WALLACE OLIVEIRA VICENTE",
  "WELINGTON MONTEIRO DE LIRA",
  "WESLEI ANACLETO",
].sort((a, b) => a.localeCompare(b)); // Garantir ordem alfabética

const pluralizar = (quantidade: number, unidade: string): string => {
  if (quantidade === 1) return unidade;
  const mapaPlural: Record<string, string> = {
    unidade: "Unidades",
    kg: "kg",
    litro: "Litros",
    metro: "Metros",
    caixa: "Caixas",
    par: "Pares",
  };
  return mapaPlural[unidade] || unidade + "s";
};

export default function Movimentacoes() {
  const utils = trpc.useUtils();

  const { data: movimentacoes = [], isLoading } = trpc.movimentacoes.list.useQuery();
  const { data: produtos = [] } = trpc.produtos.list.useQuery();

  const createMovimentacao = trpc.movimentacoes.create.useMutation({
    onSuccess: () => {
      utils.movimentacoes.list.invalidate();
      utils.produtos.list.invalidate();
      toast.success("Movimentação registrada");
      setOpenDialog(false);
      setFormData({
        produto_id: "",
        tipo: "entrada",
        quantidade: 0,
        responsavel: "",
        funcionario: "",
        motivo: "",
        observacoes: "",
      });
      setProdutoOpen(false);
      setFuncionarioOpen(false);
    },
    onError: (error) => toast.error("Erro: " + error.message),
  });

  const [filtroTipo, setFiltroTipo] = useState<string>("todas");
  const [openDialog, setOpenDialog] = useState(false);
  const [produtoOpen, setProdutoOpen] = useState(false);
  const [funcionarioOpen, setFuncionarioOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<any>>({
    produto_id: "",
    tipo: "entrada",
    quantidade: 0,
    responsavel: "",
    funcionario: "",
    motivo: "",
    observacoes: "",
  });

  // Produtos ordenados alfabeticamente
  const produtosOrdenados = useMemo(() => {
    return [...produtos].sort((a, b) => a.nome.localeCompare(b.nome));
  }, [produtos]);

  const produtoSelecionado = useMemo(() => {
    return produtosOrdenados.find((p) => p.id === formData.produto_id);
  }, [formData.produto_id, produtosOrdenados]);

  const handleSalvar = () => {
    if (!formData.produto_id || !formData.quantidade || !formData.responsavel) {
      toast.error("Preencha todos os campos obrigatórios");
      return;
    }

    const agora = new Date();
    const data = agora.toISOString().split("T")[0];
    const hora = agora.toTimeString().split(" ")[0];

    createMovimentacao.mutate({
      produto_id: formData.produto_id,
      tipo: formData.tipo as any,
      quantidade: Number(formData.quantidade),
      data,
      hora,
      responsavel: formData.responsavel,
      funcionario: formData.funcionario,
      motivo: formData.motivo,
      observacoes: formData.observacoes,
    });
  };

  const movimentacoesFiltradas = movimentacoes.filter((m) =>
    filtroTipo === "todas" ? true : m.tipo === filtroTipo
  );

  const getNomeProduto = (id: string) => {
    return produtos.find((p) => p.id === id)?.nome || "Produto desconhecido";
  };

  const getUnidadeProduto = (id: string) => {
    return produtos.find((p) => p.id === id)?.unidade || "unidade";
  };

  const getTipoIcon = (tipo: string) => {
    return tipo === "entrada" ? (
      <ArrowUp className="w-5 h-5 text-green-400" />
    ) : tipo === "saida" ? (
      <ArrowDown className="w-5 h-5 text-orange-400" />
    ) : (
      <Edit2 className="w-5 h-5 text-blue-400" />
    );
  };

  const getTipoColor = (tipo: string) => {
    switch (tipo) {
      case "entrada": return "bg-green-500/20 text-green-400";
      case "saida": return "bg-orange-500/20 text-orange-400";
      case "ajuste": return "bg-blue-500/20 text-blue-400";
      default: return "bg-gray-500/20 text-gray-400";
    }
  };

  if (isLoading) {
    return (
      <div className="p-6 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Movimentações</h1>
          <p className="text-muted-foreground mt-1">Histórico de entradas, saídas e ajustes</p>
        </div>
        <Dialog open={openDialog} onOpenChange={setOpenDialog}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              Nova Movimentação
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border max-w-md">
            <DialogHeader>
              <DialogTitle>Registrar Movimentação</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 max-h-[70vh] overflow-y-auto px-1">
              {/* Campo Produto com busca */}
              <div>
                <Label>Produto</Label>
                <Popover open={produtoOpen} onOpenChange={setProdutoOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={produtoOpen}
                      className="w-full justify-between bg-secondary border-border text-left font-normal"
                    >
                      {produtoSelecionado
                        ? `${produtoSelecionado.nome} (${produtoSelecionado.codigo})${produtoSelecionado.locado ? " [LOCADO]" : ""}`
                        : "Selecione um produto..."}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                    <Command>
                      <CommandInput placeholder="Buscar produto..." />
                      <CommandList>
                        <CommandEmpty>Nenhum produto encontrado.</CommandEmpty>
                        <CommandGroup>
                          {produtosOrdenados.map((produto) => (
                            <CommandItem
                              key={produto.id}
                              value={produto.nome + produto.codigo}
                              onSelect={() => {
                                setFormData({ ...formData, produto_id: produto.id });
                                setProdutoOpen(false);
                              }}
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4",
                                  formData.produto_id === produto.id ? "opacity-100" : "opacity-0"
                                )}
                              />
                              {produto.nome} ({produto.codigo})
                              {produto.locado && " [LOCADO]"}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Tipo</Label>
                  <Select
                    value={formData.tipo || "entrada"}
                    onValueChange={(value) => setFormData({ ...formData, tipo: value as any })}
                  >
                    <SelectTrigger className="bg-secondary border-border">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-border">
                      <SelectItem value="entrada">Entrada</SelectItem>
                      <SelectItem value="saida">Saída</SelectItem>
                      <SelectItem value="ajuste">Ajuste</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Quantidade</Label>
                  <Input
                    type="number"
                    value={formData.quantidade || 0}
                    onChange={(e) => setFormData({ ...formData, quantidade: parseInt(e.target.value) || 0 })}
                    className="bg-secondary border-border"
                  />
                </div>
              </div>

              <div>
                <Label>Motivo</Label>
                <Select
                  value={formData.motivo || ""}
                  onValueChange={(value) => setFormData({ ...formData, motivo: value })}
                >
                  <SelectTrigger className="bg-secondary border-border">
                    <SelectValue placeholder="Selecione um motivo" />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border">
                    {MOTIVOS[formData.tipo as keyof typeof MOTIVOS]?.map((motivo) => (
                      <SelectItem key={motivo} value={motivo}>
                        {motivo}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Responsável</Label>
                <Input
                  value={formData.responsavel || ""}
                  onChange={(e) => setFormData({ ...formData, responsavel: e.target.value })}
                  placeholder="Nome do responsável"
                  className="bg-secondary border-border"
                />
              </div>

              {/* Campo Funcionário com busca e lista fixa */}
              <div>
                <Label>Funcionário (quem pegou)</Label>
                <Popover open={funcionarioOpen} onOpenChange={setFuncionarioOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={funcionarioOpen}
                      className="w-full justify-between bg-secondary border-border text-left font-normal"
                    >
                      {formData.funcionario || "Selecione um funcionário..."}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                    <Command>
                      <CommandInput placeholder="Buscar funcionário..." />
                      <CommandList>
                        <CommandEmpty>Nenhum funcionário encontrado.</CommandEmpty>
                        <CommandGroup>
                          {FUNCIONARIOS.map((nome) => (
                            <CommandItem
                              key={nome}
                              value={nome}
                              onSelect={() => {
                                setFormData({ ...formData, funcionario: nome });
                                setFuncionarioOpen(false);
                              }}
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4",
                                  formData.funcionario === nome ? "opacity-100" : "opacity-0"
                                )}
                              />
                              {nome}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>

              <div>
                <Label>Observações</Label>
                <Input
                  value={formData.observacoes || ""}
                  onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })}
                  placeholder="Observações adicionais"
                  className="bg-secondary border-border"
                />
              </div>

              <Button
                onClick={handleSalvar}
                className="w-full"
                disabled={createMovimentacao.isPending}
              >
                {createMovimentacao.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Registrar Movimentação"
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="p-4 bg-card border border-border">
        <Select value={filtroTipo} onValueChange={setFiltroTipo}>
          <SelectTrigger className="w-full md:w-48 bg-secondary border-border">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-card border-border">
            <SelectItem value="todas">Todas as movimentações</SelectItem>
            <SelectItem value="entrada">Entradas</SelectItem>
            <SelectItem value="saida">Saídas</SelectItem>
            <SelectItem value="ajuste">Ajustes</SelectItem>
          </SelectContent>
        </Select>
      </Card>

      <div className="space-y-4">
        {movimentacoesFiltradas.length === 0 ? (
          <Card className="p-8 bg-card border border-border text-center text-muted-foreground">
            <p>Nenhuma movimentação registrada</p>
          </Card>
        ) : (
          movimentacoesFiltradas.map((mov) => {
            const unidade = getUnidadeProduto(mov.produto_id);
            const unidadePlural = pluralizar(mov.quantidade, unidade);
            return (
              <Card key={mov.id} className="p-6 bg-card border border-border hover:border-primary/50 transition-colors">
                <div className="flex items-start gap-4">
                  <div className="mt-1">{getTipoIcon(mov.tipo)}</div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-lg font-semibold text-foreground">
                        {getNomeProduto(mov.produto_id)}
                      </h3>
                      <span className={`px-3 py-1 rounded text-xs font-semibold ${getTipoColor(mov.tipo)}`}>
                        {mov.tipo === "entrada" && "Entrada"}
                        {mov.tipo === "saida" && "Saída"}
                        {mov.tipo === "ajuste" && "Ajuste"}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-3 text-sm">
                      <div>
                        <p className="text-muted-foreground">Quantidade</p>
                        <p className="text-foreground font-medium">{mov.quantidade} {unidadePlural}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Data/Hora</p>
                        <p className="text-foreground font-medium">{mov.data} {mov.hora}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Responsável</p>
                        <p className="text-foreground font-medium">{mov.responsavel}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Funcionário</p>
                        <p className="text-foreground font-medium">{mov.funcionario || "-"}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Motivo</p>
                        <p className="text-foreground font-medium">{mov.motivo || "-"}</p>
                      </div>
                    </div>
                    {mov.observacoes && (
                      <p className="text-sm text-muted-foreground bg-secondary/50 p-3 rounded">
                        {mov.observacoes}
                      </p>
                    )}
                  </div>
                </div>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}