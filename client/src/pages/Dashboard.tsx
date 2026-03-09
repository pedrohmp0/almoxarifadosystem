import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { AlertCircle, TrendingUp, Package, AlertTriangle } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

// Função para pluralizar unidade de forma consistente (primeira letra maiúscula no plural)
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
  return mapaPlural[unidade] || unidade;
};

// Cores vibrantes mas profissionais (tema dark)
const COLORS = [
  "#3b82f6", // azul
  "#10b981", // verde
  "#f59e0b", // âmbar
  "#ef4444", // vermelho
  "#8b5cf6", // roxo
  "#ec4899", // rosa
  "#06b6d4", // ciano
  "#84cc16", // lima
];

// Componente de tooltip personalizado para o gráfico de pizza
const CustomPieTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-card border border-border p-3 rounded-lg shadow-lg text-foreground">
        <p className="font-medium text-sm">{data.name}</p>
        <p className="text-xs text-muted-foreground">
          Quantidade: <span className="text-foreground font-semibold">{data.value}</span>
        </p>
        {data.percent && (
          <p className="text-xs text-muted-foreground">
            Percentual: <span className="text-foreground font-semibold">
              {(data.percent * 100).toFixed(1)}%
            </span>
          </p>
        )}
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const { data: produtos = [], isLoading: produtosLoading } = trpc.produtos.list.useQuery();
  const { data: movimentacoes = [] } = trpc.movimentacoes.list.useQuery();

  if (produtosLoading) {
    return (
      <div className="p-6 flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  // ========== CÁLCULOS PARA OS CARDS ==========
  const totalProdutos = produtos.length;
  const produtosBaixos = produtos.filter((p) => p.status !== "ok").length;
  const produtosCriticos = produtos.filter((p) => p.status === "critico").length;
  const totalEstoque = produtos.reduce((sum, p) => sum + p.estoque_atual, 0);

  // ========== GRÁFICO DE LINHA (TENDÊNCIA) ==========
  const movimentacoesAgrupadas = movimentacoes.reduce((acc, mov) => {
    const data = mov.data;
    if (!acc[data]) {
      acc[data] = { data, entrada: 0, saida: 0 };
    }
    if (mov.tipo === "entrada") acc[data].entrada += mov.quantidade;
    else if (mov.tipo === "saida") acc[data].saida += mov.quantidade;
    return acc;
  }, {} as Record<string, any>);

  const tendenciaData = Object.values(movimentacoesAgrupadas).sort((a, b) => {
    if (!a.data || !b.data) return 0;
    return a.data.localeCompare(b.data);
  });

  // ========== GRÁFICO DE PIZZA (CATEGORIAS) ==========
  // Contar produtos por categoria (já normalizadas pelo backend)
  const categoriasCount = produtos.reduce((acc, p) => {
    const cat = p.categoria;
    if (cat) {
      acc[cat] = (acc[cat] || 0) + 1;
    }
    return acc;
  }, {} as Record<string, number>);

  // Transformar em array e ordenar por quantidade (maior para menor)
  const categoriasArray = Object.entries(categoriasCount)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  // Se não houver categorias, mostra um placeholder
  const hasData = categoriasArray.length > 0;

  // Limitar a 6 categorias principais, o resto vira "Outros"
  const LIMITE = 6;
  let categoriasParaGrafico = [];
  if (hasData) {
    const principais = categoriasArray.slice(0, LIMITE);
    const outros = categoriasArray.slice(LIMITE).reduce((acc, item) => acc + item.value, 0);
    categoriasParaGrafico = outros > 0
      ? [...principais, { name: "Outros", value: outros }]
      : principais;
  } else {
    categoriasParaGrafico = [{ name: "Sem dados", value: 1 }];
  }

  // Calcular percentuais para exibir no tooltip
  const totalCategorias = categoriasArray.reduce((acc, item) => acc + item.value, 0);
  const categoriasComPercent = categoriasParaGrafico.map(item => ({
    ...item,
    percent: item.value / totalCategorias,
  }));

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Cabeçalho */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Visão geral do almoxarifado</p>
      </div>

      {/* Cards de KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5 bg-card border border-border hover:border-primary/50 transition-colors">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-muted-foreground text-xs font-medium uppercase tracking-wider">
                Total de Produtos
              </p>
              <p className="text-2xl font-bold text-foreground mt-2">{totalProdutos}</p>
            </div>
            <Package className="w-8 h-8 text-primary opacity-30" />
          </div>
        </Card>

        <Card className="p-5 bg-card border border-border hover:border-primary/50 transition-colors">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-muted-foreground text-xs font-medium uppercase tracking-wider">
                Estoque Total
              </p>
              <p className="text-2xl font-bold text-foreground mt-2">{totalEstoque}</p>
            </div>
            <TrendingUp className="w-8 h-8 text-primary opacity-30" />
          </div>
        </Card>

        <Card className="p-5 bg-card border border-border hover:border-accent/50 transition-colors">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-muted-foreground text-xs font-medium uppercase tracking-wider">
                Estoque Baixo
              </p>
              <p className="text-2xl font-bold text-accent mt-2">{produtosBaixos}</p>
            </div>
            <AlertCircle className="w-8 h-8 text-accent opacity-30" />
          </div>
        </Card>

        <Card className="p-5 bg-card border border-border hover:border-destructive/50 transition-colors">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-muted-foreground text-xs font-medium uppercase tracking-wider">
                Crítico
              </p>
              <p className="text-2xl font-bold text-destructive mt-2">{produtosCriticos}</p>
            </div>
            <AlertTriangle className="w-8 h-8 text-destructive opacity-30" />
          </div>
        </Card>
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Gráfico de linha (tendência) - ocupa 2 colunas */}
        <Card className="lg:col-span-2 p-5 bg-card border border-border">
          <h2 className="text-base font-semibold text-foreground mb-4">
            Tendência de Movimentações
          </h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={tendenciaData.length ? tendenciaData : [{ data: "Sem dados", entrada: 0, saida: 0 }]}
                margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="data" stroke="#94a3b8" tick={{ fontSize: 12 }} />
                <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1a1f26",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "8px",
                    color: "#f1f5f9",
                  }}
                  itemStyle={{ color: "#f1f5f9" }}
                  labelStyle={{ color: "#f1f5f9", fontWeight: "bold" }}
                />
                <Legend wrapperStyle={{ color: "#f1f5f9", fontSize: "12px" }} />
                <Line
                  type="monotone"
                  dataKey="entrada"
                  name="Entradas"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 6 }}
                />
                <Line
                  type="monotone"
                  dataKey="saida"
                  name="Saídas"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Gráfico de pizza (categorias) */}
        <Card className="p-5 bg-card border border-border">
          <h2 className="text-base font-semibold text-foreground mb-4">
            Produtos por Categoria
          </h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoriasComPercent}
                  cx="50%"
                  cy="45%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                  nameKey="name"
                  label={({ name, percent }) =>
                    percent && percent > 0.05 ? `${(percent * 100).toFixed(0)}%` : ""
                  }
                  labelLine={false}
                >
                  {categoriasComPercent.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                      stroke="rgba(0,0,0,0.2)"
                      strokeWidth={1}
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomPieTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          {/* Legenda customizada em grid */}
          {hasData && (
            <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
              {categoriasComPercent.map((cat, idx) => (
                <div key={cat.name} className="flex items-center gap-2 truncate">
                  <span
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                  />
                  <span className="text-muted-foreground truncate">
                    {cat.name} <span className="text-foreground font-medium">({cat.value})</span>
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Lista de produtos para reposição (se houver) */}
      {produtosBaixos > 0 && (
        <Card className="p-5 bg-card border border-accent/30">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <h3 className="text-base font-semibold text-foreground">Produtos para Reposição</h3>
              <p className="text-xs text-muted-foreground mt-1">
                {produtosBaixos} produto(s) com estoque abaixo do mínimo
              </p>
              <div className="mt-3 space-y-2 max-h-64 overflow-y-auto pr-1">
                {produtos
                  .filter((p) => p.status !== "ok")
                  .map((p) => {
                    const unidadePlural = pluralizar(p.estoque_atual, p.unidade);
                    return (
                      <div
                        key={p.id}
                        className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg text-sm"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-foreground font-medium truncate">{p.nome}</p>
                          <p className="text-muted-foreground text-xs">
                            {p.estoque_atual} {unidadePlural} / mín {p.estoque_minimo} {p.unidade}
                          </p>
                        </div>
                        <div
                          className={`ml-3 px-2 py-1 rounded text-xs font-semibold whitespace-nowrap ${
                            p.status === "critico"
                              ? "bg-destructive/20 text-destructive"
                              : "bg-accent/20 text-accent"
                          }`}
                        >
                          {p.status === "critico" ? "Crítico" : "Baixo"}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}