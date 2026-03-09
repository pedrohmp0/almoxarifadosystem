import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ShoppingCart, CheckCircle, Clock, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

const pluralizar = (quantidade: number, unidade: string): string => {
  if (quantidade === 1) return unidade;
  const mapaPlural: Record<string, string> = {
    "unidade": "unidades",
    "kg": "kg",
    "litro": "litros",
    "metro": "metros",
    "caixa": "caixas",
    "par": "pares",
  };
  return mapaPlural[unidade] || unidade + "s";
};

export default function ListaCompras() {
  const utils = trpc.useUtils();

  const { data: itens = [], isLoading } = trpc.listaCompras.list.useQuery();
  const updateStatus = trpc.listaCompras.update.useMutation({
    onSuccess: () => {
      utils.listaCompras.list.invalidate();
      toast.success("Status atualizado");
    },
    onError: (error) => toast.error("Erro: " + error.message),
  });
  const deleteItem = trpc.listaCompras.delete.useMutation({
    onSuccess: () => {
      utils.listaCompras.list.invalidate();
      toast.success("Item removido");
    },
    onError: (error) => toast.error("Erro: " + error.message),
  });

  const [filtroStatus, setFiltroStatus] = useState<string>("todas");

  const listaFiltrada = itens.filter((item) =>
    filtroStatus === "todas" ? true : item.status === filtroStatus
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pendente": return "bg-yellow-500/20 text-yellow-400";
      case "solicitado": return "bg-blue-500/20 text-blue-400";
      case "recebido": return "bg-green-500/20 text-green-400";
      default: return "bg-gray-500/20 text-gray-400";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pendente": return <Clock className="w-5 h-5" />;
      case "solicitado": return <ShoppingCart className="w-5 h-5" />;
      case "recebido": return <CheckCircle className="w-5 h-5" />;
      default: return null;
    }
  };

  const totalItens = itens.length;
  const itensPendentes = itens.filter((i) => i.status === "pendente").length;
  const itensSolicitados = itens.filter((i) => i.status === "solicitado").length;
  const itensRecebidos = itens.filter((i) => i.status === "recebido").length;

  if (isLoading) {
    return (
      <div className="p-6 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Lista de Compras</h1>
        <p className="text-muted-foreground mt-1">Produtos para reposição gerados automaticamente</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4 bg-card border border-border">
          <p className="text-muted-foreground text-sm font-medium">Total de Itens</p>
          <p className="text-2xl font-bold text-foreground mt-2">{totalItens}</p>
        </Card>
        <Card className="p-4 bg-card border border-border">
          <p className="text-muted-foreground text-sm font-medium">Pendentes</p>
          <p className="text-2xl font-bold text-yellow-400 mt-2">{itensPendentes}</p>
        </Card>
        <Card className="p-4 bg-card border border-border">
          <p className="text-muted-foreground text-sm font-medium">Solicitados</p>
          <p className="text-2xl font-bold text-blue-400 mt-2">{itensSolicitados}</p>
        </Card>
        <Card className="p-4 bg-card border border-border">
          <p className="text-muted-foreground text-sm font-medium">Recebidos</p>
          <p className="text-2xl font-bold text-green-400 mt-2">{itensRecebidos}</p>
        </Card>
      </div>

      <Card className="p-4 bg-card border border-border">
        <Select value={filtroStatus} onValueChange={setFiltroStatus}>
          <SelectTrigger className="w-full md:w-48 bg-secondary border-border">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-card border-border">
            <SelectItem value="todas">Todos os status</SelectItem>
            <SelectItem value="pendente">Pendentes</SelectItem>
            <SelectItem value="solicitado">Solicitados</SelectItem>
            <SelectItem value="recebido">Recebidos</SelectItem>
          </SelectContent>
        </Select>
      </Card>

      <div className="space-y-4">
        {listaFiltrada.length === 0 ? (
          <Card className="p-8 bg-card border border-border text-center text-muted-foreground">
            <p>Nenhum item na lista de compras</p>
          </Card>
        ) : (
          listaFiltrada.map((item) => {
            const unidade = item.produtos?.unidade || "unidade";
            const unidadePlural = pluralizar(item.quantidade_sugerida, unidade);
            return (
              <Card key={item.id} className="p-6 bg-card border border-border hover:border-primary/50 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="mt-1">{getStatusIcon(item.status)}</div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-lg font-semibold text-foreground">
                          {item.produtos?.nome || "Produto"}
                        </h3>
                        <span className={`px-3 py-1 rounded text-xs font-semibold ${getStatusColor(item.status)}`}>
                          {item.status === "pendente" && "Pendente"}
                          {item.status === "solicitado" && "Solicitado"}
                          {item.status === "recebido" && "Recebido"}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Categoria</p>
                          <p className="text-foreground font-medium">{item.produtos?.categoria || "-"}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Quantidade</p>
                          <p className="text-foreground font-medium">
                            {item.quantidade_sugerida} {unidadePlural}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Data de Criação</p>
                          <p className="text-foreground font-medium">{item.data_criacao}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Estoque Atual</p>
                          <p className="text-foreground font-medium">
                            {item.produtos?.estoque_atual || 0} {unidadePlural}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    {item.status !== "recebido" && (
                      <>
                        {item.status === "pendente" && (
                          <Button
                            size="sm"
                            className="bg-blue-500/20 text-blue-400 hover:bg-blue-500/30"
                            onClick={() => updateStatus.mutate({ id: item.id, status: "solicitado" })}
                            disabled={updateStatus.isPending}
                          >
                            {updateStatus.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Solicitar"}
                          </Button>
                        )}
                        {item.status === "solicitado" && (
                          <Button
                            size="sm"
                            className="bg-green-500/20 text-green-400 hover:bg-green-500/30"
                            onClick={() => updateStatus.mutate({ id: item.id, status: "recebido" })}
                            disabled={updateStatus.isPending}
                          >
                            {updateStatus.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Recebido"}
                          </Button>
                        )}
                      </>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-destructive hover:bg-destructive/10"
                      onClick={() => deleteItem.mutate({ id: item.id })}
                      disabled={deleteItem.isPending}
                    >
                      {deleteItem.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Remover"}
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })
        )}
      </div>

      <Card className="p-4 bg-secondary/50 border border-border text-sm text-muted-foreground">
        <p>
          A lista de compras é gerada automaticamente quando o estoque de um produto fica abaixo de 110% do estoque
          mínimo. A quantidade sugerida é o dobro do mínimo menos o atual.
        </p>
      </Card>
    </div>
  );
}