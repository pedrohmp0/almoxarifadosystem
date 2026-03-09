import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Trash2, Edit2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

export default function Configuracoes() {
  const utils = trpc.useUtils();

  const { data: categorias = [], isLoading } = trpc.categorias.list.useQuery();
  const createCategoria = trpc.categorias.create.useMutation({
    onSuccess: () => {
      utils.categorias.list.invalidate();
      toast.success("Categoria adicionada");
      setNovaCategoria("");
      setNovaDescricao("");
    },
    onError: (error) => toast.error("Erro: " + error.message),
  });
  const updateCategoria = trpc.categorias.update.useMutation({
    onSuccess: () => {
      utils.categorias.list.invalidate();
      toast.success("Categoria atualizada");
      setEditandoId(null);
    },
    onError: (error) => toast.error("Erro: " + error.message),
  });
  const deleteCategoria = trpc.categorias.delete.useMutation({
    onSuccess: () => {
      utils.categorias.list.invalidate();
      toast.success("Categoria deletada");
    },
    onError: (error) => toast.error("Erro: " + error.message),
  });

  const [novaCategoria, setNovaCategoria] = useState("");
  const [novaDescricao, setNovaDescricao] = useState("");
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [editandoNome, setEditandoNome] = useState("");
  const [editandoDesc, setEditandoDesc] = useState("");

  const handleAdicionarCategoria = () => {
    if (!novaCategoria.trim()) {
      toast.error("Digite o nome da categoria");
      return;
    }
    createCategoria.mutate({ nome: novaCategoria, descricao: novaDescricao });
  };

  const handleIniciarEdicao = (cat: any) => {
    setEditandoId(cat.id);
    setEditandoNome(cat.nome);
    setEditandoDesc(cat.descricao || "");
  };

  const handleSalvarEdicao = () => {
    if (!editandoNome.trim()) {
      toast.error("O nome não pode estar vazio");
      return;
    }
    updateCategoria.mutate({
      id: editandoId!,
      nome: editandoNome,
      descricao: editandoDesc,
    });
  };

  const handleDeletarCategoria = (id: string) => {
    if (confirm("Tem certeza que deseja deletar esta categoria?")) {
      deleteCategoria.mutate({ id });
    }
  };

  const handleExportarDados = () => {
    // Ainda usando localStorage para exportar, mas podemos mudar para buscar do Supabase
    const dados = {
      produtos: localStorage.getItem("almoxarifado_produtos"),
      movimentacoes: localStorage.getItem("almoxarifado_movimentacoes"),
      lista_compras: localStorage.getItem("almoxarifado_lista_compras"),
      categorias: localStorage.getItem("almoxarifado_categorias"),
      data_exportacao: new Date().toISOString(),
    };
    const dataStr = JSON.stringify(dados, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `almoxarifado_backup_${new Date().toISOString().split("T")[0]}.json`;
    link.click();
    toast.success("Dados exportados com sucesso");
  };

  const handleLimparDados = () => {
    if (confirm("Tem certeza que deseja limpar TODOS os dados? Esta ação não pode ser desfeita!")) {
      localStorage.removeItem("almoxarifado_produtos");
      localStorage.removeItem("almoxarifado_movimentacoes");
      localStorage.removeItem("almoxarifado_lista_compras");
      localStorage.removeItem("almoxarifado_categorias");
      toast.success("Todos os dados foram limpos (apenas localStorage)");
      window.location.reload();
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
      <div>
        <h1 className="text-3xl font-bold text-foreground">Configurações</h1>
        <p className="text-muted-foreground mt-1">Gerenciar categorias e configurações do sistema</p>
      </div>

      <Card className="p-6 bg-card border border-border">
        <h2 className="text-xl font-semibold text-foreground mb-4">Categorias de Produtos</h2>

        <div className="space-y-4 mb-6">
          <div>
            <Label>Nome da Categoria</Label>
            <Input
              value={novaCategoria}
              onChange={(e) => setNovaCategoria(e.target.value)}
              placeholder="Ex: Ferramentas Especiais"
              className="bg-secondary border-border"
              onKeyPress={(e) => e.key === "Enter" && handleAdicionarCategoria()}
            />
          </div>
          <div>
            <Label>Descrição</Label>
            <Input
              value={novaDescricao}
              onChange={(e) => setNovaDescricao(e.target.value)}
              placeholder="Descrição da categoria"
              className="bg-secondary border-border"
            />
          </div>
          <Button
            onClick={handleAdicionarCategoria}
            className="gap-2"
            disabled={createCategoria.isPending}
          >
            {createCategoria.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Plus className="w-4 h-4" />
            )}
            Adicionar Categoria
          </Button>
        </div>

        <div className="space-y-2">
          {categorias.map((categoria) => (
            <div key={categoria.id} className="flex items-center justify-between p-4 bg-secondary/50 rounded-lg">
              {editandoId === categoria.id ? (
                <div className="flex-1 flex gap-2 items-center">
                  <Input
                    value={editandoNome}
                    onChange={(e) => setEditandoNome(e.target.value)}
                    className="w-1/3"
                  />
                  <Input
                    value={editandoDesc}
                    onChange={(e) => setEditandoDesc(e.target.value)}
                    className="w-1/2"
                  />
                  <Button size="sm" onClick={handleSalvarEdicao} disabled={updateCategoria.isPending}>
                    Salvar
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setEditandoId(null)}>
                    Cancelar
                  </Button>
                </div>
              ) : (
                <>
                  <div>
                    <p className="text-foreground font-medium">{categoria.nome}</p>
                    <p className="text-muted-foreground text-sm">{categoria.descricao}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleIniciarEdicao(categoria)}
                      className="text-primary hover:bg-primary/10"
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeletarCategoria(categoria.id)}
                      className="text-destructive hover:bg-destructive/10"
                      disabled={deleteCategoria.isPending}
                    >
                      {deleteCategoria.isPending ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-6 bg-card border border-border">
        <h2 className="text-xl font-semibold text-foreground mb-4">Gerenciar Dados</h2>

        <div className="space-y-3">
          <Button onClick={handleExportarDados} className="w-full gap-2" variant="outline">
            Exportar Dados (JSON)
          </Button>
          <Button
            onClick={handleLimparDados}
            className="w-full gap-2 bg-destructive/20 text-destructive hover:bg-destructive/30"
          >
            Limpar Todos os Dados (localStorage)
          </Button>
        </div>

        <div className="mt-4 p-4 bg-secondary/50 rounded text-sm text-muted-foreground">
          <p>
            Use a função de exportar para fazer backup dos seus dados. Você pode restaurar esses dados importando o
            arquivo JSON (ainda não implementado).
          </p>
        </div>
      </Card>

      <Card className="p-6 bg-card border border-border">
        <h2 className="text-xl font-semibold text-foreground mb-4">Sobre o Sistema</h2>

        <div className="space-y-3 text-sm text-muted-foreground">
          <div>
            <p className="text-foreground font-medium">Almoxarifado Pro v1.0</p>
            <p>Sistema profissional de gestão de inventário com Supabase</p>
          </div>
          <div>
            <p className="text-foreground font-medium">Armazenamento</p>
            <p>Dados armazenados no Supabase (nuvem) com fallback localStorage</p>
          </div>
          <div>
            <p className="text-foreground font-medium">Privacidade</p>
            <p>Seus dados são armazenados no Supabase e localmente.</p>
          </div>
        </div>
      </Card>
    </div>
  );
}