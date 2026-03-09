import { trpc } from "@/lib/trpc";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export function SupabaseStatus() {
  const { data, isLoading, error } = trpc.supabaseHealth.useQuery(undefined, {
    refetchInterval: 30000,
  });

  const connected = data?.connected;
  const errorMessage = data?.error || error?.message;

  // Define a cor baseada no estado
  let color = "bg-gray-500"; // padrão (erro ou desconhecido)
  if (connected) color = "bg-green-500";
  else if (!isLoading && !connected) color = "bg-red-500";

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div className="relative inline-flex items-center">
          <span
            className={cn(
              "h-2.5 w-2.5 rounded-full",
              color,
              isLoading && "animate-pulse"
            )}
          />
        </div>
      </TooltipTrigger>
      <TooltipContent side="top">
        {isLoading ? (
          "Verificando conexão..."
        ) : connected ? (
          "Conectado ao Supabase"
        ) : (
          <span className="text-destructive-foreground">
            Erro: {errorMessage || "Falha na conexão"}
          </span>
        )}
      </TooltipContent>
    </Tooltip>
  );
}