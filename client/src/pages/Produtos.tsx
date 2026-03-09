import { useEffect, useState } from "react";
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
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Edit2, Trash2, Search } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

interface Produto {
  id: string;
  nome: string;
  codigo: string;
  categoria: string;
  estoque_atual: number;
  estoque_minimo: number;
  unidade: string;
  localizacao?: string | null;
  locado: boolean;
  status: "ok" | "baixo" | "critico";
}

const UNIDADES = ["unidade", "kg", "litro", "metro", "caixa", "par"];

// Função para pluralizar unidade com capitalização correta
const pluralizar = (quantidade: number, unidade: string): string => {
  if (quantidade === 1) return unidade;
  // Mapa de plurais com primeira letra maiúscula (exceto kg)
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

// Função para normalizar string (remove acentos e converte para minúsculas)
const normalizeString = (str: string): string => {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
};

export default function Produtos() {
  const utils = trpc.useUtils();

  const { data: produtos = [], isLoading } = trpc.produtos.list.useQuery();
  const { data: categorias = [] } = trpc.categorias.list.useQuery();

  const createProduto = trpc.produtos.create.useMutation({
    onSuccess: () => {
      utils.produtos.list.invalidate();
      toast.success("Produto adicionado com sucesso");
    },
    onError: (error) => toast.error("Erro: " + error.message),
  });

  const updateProduto = trpc.produtos.update.useMutation({
    onSuccess: () => {
      utils.produtos.list.invalidate();
      toast.success("Produto atualizado com sucesso");
    },
    onError: (error) => toast.error("Erro: " + error.message),
  });

  const deleteProduto = trpc.produtos.delete.useMutation({
    onSuccess: () => {
      utils.produtos.list.invalidate();
      toast.success("Produto removido com sucesso");
    },
    onError: (error) => toast.error("Erro: " + error.message),
  });

  const [filtroCategoria, setFiltroCategoria] = useState<string>("todas");
  const [busca, setBusca] = useState("");
  const [openDialog, setOpenDialog] = useState(false);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Produto>>({
    nome: "",
    codigo: "",
    categoria: "",
    estoque_atual: 0,
    estoque_minimo: 0,
    unidade: "unidade",
    localizacao: "",
    locado: false,
  });

  useEffect(() => {
    if (categorias.length > 0 && !formData.categoria) {
      setFormData(prev => ({ ...prev, categoria: categorias[0]?.nome || "" }));
    }
  }, [categorias]);

  const handleSalvar = () => {
    if (!formData.nome || !formData.codigo || !formData.categoria) {
      toast.error("Preencha nome, código e categoria do produto");
      return;
    }

    const dados = {
      ...formData,
      localizacao: formData.localizacao?.trim() || null,
      estoque_atual: Number(formData.estoque_atual) || 0,
      estoque_minimo: Number(formData.estoque_minimo) || 0,
    };

    if (editandoId) {
      updateProduto.mutate({ id: editandoId, ...dados });
    } else {
      createProduto.mutate(dados as any);
    }

    setOpenDialog(false);
    setEditandoId(null);
    setFormData({
      nome: "",
      codigo: "",
      categoria: categorias[0]?.nome || "",
      estoque_atual: 0,
      estoque_minimo: 0,
      unidade: "unidade",
      localizacao: "",
      locado: false,
    });
  };

  const handleEditar = (produto: Produto) => {
    setFormData({
      ...produto,
      localizacao: produto.localizacao || "",
    });
    setEditandoId(produto.id);
    setOpenDialog(true);
  };

  const handleDeletar = (id: string) => {
    if (confirm("Tem certeza que deseja deletar este produto?")) {
      deleteProduto.mutate({ id });
    }
  };

  // Filtro com normalização
  const produtosFiltrados = produtos.filter((p) => {
    if (filtroCategoria !== "todas") {
      const catProdNorm = normalizeString(p.categoria);
      const catFiltroNorm = normalizeString(filtroCategoria);
      if (catProdNorm !== catFiltroNorm) return false;
    }

    if (busca.trim() !== "") {
      const nomeNorm = normalizeString(p.nome);
      const codigoNorm = normalizeString(p.codigo);
      const buscaNorm = normalizeString(busca);
      if (!nomeNorm.includes(buscaNorm) && !codigoNorm.includes(buscaNorm)) return false;
    }

    return true;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ok": return "bg-green-500/20 text-green-400";
      case "baixo": return "bg-yellow-500/20 text-yellow-400";
      case "critico": return "bg-red-500/20 text-red-400";
      default: return "bg-gray-500/20 text-gray-400";
    }
  };

  if (isLoading) {
    return (
      <div className="p-6 flex justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Produtos</h1>
          <p className="text-muted-foreground mt-1">Gerenciar inventário de produtos</p>
        </div>
        <Dialog open={openDialog} onOpenChange={setOpenDialog}>
          <DialogTrigger asChild>
            <Button
              onClick={() => {
                setEditandoId(null);
                setFormData({
                  nome: "",
                  codigo: "",
                  categoria: categorias[0]?.nome || "",
                  estoque_atual: 0,
                  estoque_minimo: 0,
                  unidade: "unidade",
                  localizacao: "",
                  locado: false,
                });
              }}
              className="gap-2"
            >
              <Plus className="w-4 h-4" />
              Novo Produto
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border max-w-md">
            <DialogHeader>
              <DialogTitle>{editandoId ? "Editar" : "Novo"} Produto</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 max-h-[70vh] overflow-y-auto px-1">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Código</Label>
                  <Input
                    value={formData.codigo || ""}
                    onChange={(e) => setFormData({ ...formData, codigo: e.target.value })}
                    placeholder="Ex: SKU-001"
                    className="bg-secondary border-border"
                  />
                </div>
                <div>
                  <Label>Nome</Label>
                  <Input
                    value={formData.nome || ""}
                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                    placeholder="Nome do produto"
                    className="bg-secondary border-border"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Categoria</Label>
                  <Select
                    value={formData.categoria || ""}
                    onValueChange={(value) => setFormData({ ...formData, categoria: value })}
                  >
                    <SelectTrigger className="bg-secondary border-border">
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-border">
                      {categorias.map((cat) => (
                        <SelectItem key={cat.id} value={cat.nome}>
                          {cat.nome}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Unidade</Label>
                  <Select
                    value={formData.unidade || "unidade"}
                    onValueChange={(value) => setFormData({ ...formData, unidade: value })}
                  >
                    <SelectTrigger className="bg-secondary border-border">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-border">
                      {UNIDADES.map((un) => (
                        <SelectItem key={un} value={un}>
                          {un}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Estoque Mínimo</Label>
                  <Input
                    type="number"
                    value={formData.estoque_minimo || 0}
                    onChange={(e) => setFormData({ ...formData, estoque_minimo: parseInt(e.target.value) || 0 })}
                    className="bg-secondary border-border"
                  />
                </div>
                <div>
                  <Label>Estoque Atual</Label>
                  <Input
                    type="number"
                    value={formData.estoque_atual || 0}
                    onChange={(e) => setFormData({ ...formData, estoque_atual: parseInt(e.target.value) || 0 })}
                    className="bg-secondary border-border"
                  />
                </div>
              </div>

              <div>
                <Label>Localização</Label>
                <Input
                  value={formData.localizacao || ""}
                  onChange={(e) => setFormData({ ...formData, localizacao: e.target.value })}
                  placeholder="Ex: Prateleira A1"
                  className="bg-secondary border-border"
                />
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="locado"
                  checked={formData.locado || false}
                  onCheckedChange={(checked) => setFormData({ ...formData, locado: checked === true })}
                />
                <Label htmlFor="locado" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                  Produto locado (alugado)
                </Label>
              </div>

              <Button
                onClick={handleSalvar}
                className="w-full"
                disabled={createProduto.isPending || updateProduto.isPending}
              >
                {createProduto.isPending || updateProduto.isPending ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                ) : editandoId ? (
                  "Atualizar Produto"
                ) : (
                  "Adicionar Produto"
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="p-4 bg-card border border-border">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nome ou código..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              className="pl-10 bg-secondary border-border"
            />
          </div>
          <Select value={filtroCategoria} onValueChange={setFiltroCategoria}>
            <SelectTrigger className="w-full md:w-48 bg-secondary border-border">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-card border-border">
              <SelectItem value="todas">Todas as categorias</SelectItem>
              {categorias.map((cat) => (
                <SelectItem key={cat.id} value={cat.nome}>
                  {cat.nome}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </Card>

      <Card className="bg-card border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary/50 border-b border-border">
              <tr>
                <th className="px-6 py-3 text-left text-muted-foreground font-semibold">Código</th>
                <th className="px-6 py-3 text-left text-muted-foreground font-semibold">Nome</th>
                <th className="px-6 py-3 text-left text-muted-foreground font-semibold">Categoria</th>
                <th className="px-6 py-3 text-left text-muted-foreground font-semibold">Estoque</th>
                <th className="px-6 py-3 text-left text-muted-foreground font-semibold">Status</th>
                <th className="px-6 py-3 text-left text-muted-foreground font-semibold">Locado</th>
                <th className="px-6 py-3 text-left text-muted-foreground font-semibold">Ações</th>
              </tr>
            </thead>
            <tbody>
              {produtosFiltrados.map((produto) => {
                const unidadePlural = pluralizar(produto.estoque_atual, produto.unidade);
                return (
                  <tr key={produto.id} className="border-b border-border hover:bg-secondary/30 transition-colors">
                    <td className="px-6 py-4 font-mono text-xs text-muted-foreground">{produto.codigo}</td>
                    <td className="px-6 py-4 text-foreground font-medium">{produto.nome}</td>
                    <td className="px-6 py-4 text-muted-foreground">{produto.categoria}</td>
                    <td className="px-6 py-4 text-foreground">
                      {produto.estoque_atual} {unidadePlural}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded text-xs font-semibold ${getStatusColor(produto.status)}`}>
                        {produto.status === "ok" && "OK"}
                        {produto.status === "baixo" && "Baixo"}
                        {produto.status === "critico" && "Crítico"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {produto.locado ? (
                        <span className="px-3 py-1 rounded text-xs font-semibold bg-blue-500/20 text-blue-400">
                          Sim
                        </span>
                      ) : (
                        <span className="px-3 py-1 rounded text-xs font-semibold bg-gray-500/20 text-gray-400">
                          Não
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditar(produto)}
                        className="text-primary hover:bg-primary/10"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeletar(produto.id)}
                        className="text-destructive hover:bg-destructive/10"
                        disabled={deleteProduto.isPending}
                      >
                        {deleteProduto.isPending ? (
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-destructive" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {produtosFiltrados.length === 0 && (
          <div className="p-8 text-center text-muted-foreground">
            <p>Nenhum produto encontrado</p>
          </div>
        )}
      </Card>
    </div>
  );
}