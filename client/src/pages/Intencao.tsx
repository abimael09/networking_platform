import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function Intencao() {
  const [formData, setFormData] = useState({
    nome: "",
    email: "",
    empresa: "",
    intencao: "",
  });
  const [isLoading, setIsLoading] = useState(false);

  const submitMutation = trpc.admissao.submitIntencao.useMutation({
    onSuccess: () => {
      alert("Intenção submetida com sucesso!");
      setFormData({ nome: "", email: "", empresa: "", intencao: "" });
    },
    onError: (error) => {
      alert("Erro: " + error.message);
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
      await submitMutation.mutateAsync(formData);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-8">Plataforma de Networking</h1>
        <Card>
          <CardHeader>
            <CardTitle>Formulário de Intenção</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Nome</label>
                <Input
                  name="nome"
                  value={formData.nome}
                  onChange={handleChange}
                  required
                  disabled={isLoading}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <Input
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  disabled={isLoading}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Empresa</label>
                <Input
                  name="empresa"
                  value={formData.empresa}
                  onChange={handleChange}
                  required
                  disabled={isLoading}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Intenção</label>
                <Textarea
                  name="intencao"
                  value={formData.intencao}
                  onChange={handleChange}
                  required
                  disabled={isLoading}
                  rows={4}
                />
              </div>
              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading ? "Enviando..." : "Enviar"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
