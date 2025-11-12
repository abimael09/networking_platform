import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/_core/hooks/useAuth";

export default function Admin() {
  const { user } = useAuth();
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const { data: intencoes, isLoading } = trpc.admissao.listIntencoes.useQuery();
  const aproveMutation = trpc.admissao.aprovarIntencao.useMutation({
    onSuccess: () => {
      alert("Intenção aprovada!");
      setSelectedId(null);
    },
  });
  const rejectMutation = trpc.admissao.rejeitarIntencao.useMutation({
    onSuccess: () => {
      alert("Intenção rejeitada!");
      setSelectedId(null);
    },
  });

  if (!user || user.role !== "admin") {
    return <div className="p-4">Acesso negado. Apenas administradores podem acessar esta página.</div>;
  }

  if (isLoading) return <div className="p-4">Carregando...</div>;

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Gerenciar Intenções de Adesão</h1>
      
      <div className="space-y-4">
        {intencoes?.map(intencao => (
          <Card key={intencao.id}>
            <CardHeader>
              <CardTitle className="text-lg">{intencao.nome}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 mb-4">
                <p><strong>Email:</strong> {intencao.email}</p>
                <p><strong>Empresa:</strong> {intencao.empresa}</p>
                <p><strong>Intenção:</strong> {intencao.intencao}</p>
                <p><strong>Status:</strong> <span className="font-semibold">{intencao.status}</span></p>
              </div>
              
              {intencao.status === "pendente" && (
                <div className="flex gap-2">
                  <Button
                    onClick={() => aproveMutation.mutate({ intencaoId: intencao.id })}
                    disabled={aproveMutation.isPending}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    Aprovar
                  </Button>
                  <Button
                    onClick={() => rejectMutation.mutate({ intencaoId: intencao.id })}
                    disabled={rejectMutation.isPending}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    Rejeitar
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
