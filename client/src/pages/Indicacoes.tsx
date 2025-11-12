import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function Indicacoes() {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    membro_indicado: "",
    empresa_indicada: "",
    contato_indicado: "",
    oportunidade: "",
  });
  const [isLoading, setIsLoading] = useState(false);

  const { data: minhasIndicacoes } = trpc.indicacoes.minhas.useQuery();
  const criarMutation = trpc.indicacoes.criar.useMutation({
    onSuccess: () => {
      alert("Indicacao criada com sucesso!");
      setFormData({
        membro_indicado: "",
        empresa_indicada: "",
        contato_indicado: "",
        oportunidade: "",
      });
      setShowForm(false);
    },
    onError: (error) => {
      alert("Erro: " + error.message);
    },
  });

  const atualizarStatusMutation = trpc.indicacoes.atualizarStatus.useMutation({
    onSuccess: () => {
      alert("Status atualizado!");
    },
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await criarMutation.mutateAsync(formData);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Minhas Indicacoes</h1>

      <Button onClick={() => setShowForm(!showForm)} className="mb-6">
        {showForm ? "Cancelar" : "Nova Indicacao"}
      </Button>

      {showForm && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Criar Nova Indicacao</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Membro Indicado</label>
                <Input
                  name="membro_indicado"
                  value={formData.membro_indicado}
                  onChange={handleChange}
                  required
                  disabled={isLoading}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Empresa Indicada</label>
                <Input
                  name="empresa_indicada"
                  value={formData.empresa_indicada}
                  onChange={handleChange}
                  required
                  disabled={isLoading}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Contato Indicado</label>
                <Input
                  name="contato_indicado"
                  type="email"
                  value={formData.contato_indicado}
                  onChange={handleChange}
                  required
                  disabled={isLoading}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Oportunidade</label>
                <Textarea
                  name="oportunidade"
                  value={formData.oportunidade}
                  onChange={handleChange}
                  required
                  disabled={isLoading}
                  rows={4}
                />
              </div>
              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading ? "Criando..." : "Criar Indicacao"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        {minhasIndicacoes?.map(indicacao => (
          <Card key={indicacao.id}>
            <CardHeader>
              <CardTitle className="text-lg">{indicacao.membro_indicado}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 mb-4">
                <p><strong>Empresa:</strong> {indicacao.empresa_indicada}</p>
                <p><strong>Contato:</strong> {indicacao.contato_indicado}</p>
                <p><strong>Oportunidade:</strong> {indicacao.oportunidade}</p>
                <p><strong>Status:</strong> <span className="font-semibold">{indicacao.status}</span></p>
              </div>

              <div className="flex gap-2">
                {["nova", "em_contato", "fechada", "recusada"].map(status => (
                  <Button
                    key={status}
                    onClick={() => atualizarStatusMutation.mutate({
                      indicacaoId: indicacao.id,
                      status: status as any,
                    })}
                    disabled={atualizarStatusMutation.isPending}
                    variant={indicacao.status === status ? "default" : "outline"}
                    className="text-sm"
                  >
                    {status}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
