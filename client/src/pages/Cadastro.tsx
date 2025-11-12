import { useState, useEffect } from "react";
import { useParams } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface ValidarTokenResponse {
  valido: boolean;
  email?: string;
  motivo?: string;
}

export default function Cadastro() {
  const { token } = useParams();
  const [formData, setFormData] = useState({
    nome: "",
    email: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [tokenValid, setTokenValid] = useState<boolean | null>(null);

  const validarTokenQuery = trpc.admissao.validarToken.useQuery(
    { token: token || "" },
    { enabled: !!token }
  );

  const completarMutation = trpc.admissao.completarCadastro.useMutation({
    onSuccess: () => {
      alert("Cadastro completado com sucesso!");
      setFormData({ nome: "", email: "" });
    },
    onError: (error) => {
      alert("Erro: " + error.message);
    },
  });

  useEffect(() => {
    if (validarTokenQuery.data) {
      setTokenValid(validarTokenQuery.data.valido);
      if (validarTokenQuery.data.valido && validarTokenQuery.data.email) {
        setFormData(prev => ({ ...prev, email: validarTokenQuery.data.email || "" }));
      }
    }
  }, [validarTokenQuery.data]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await completarMutation.mutateAsync({
        token: token || "",
        ...formData,
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!token) {
    return <div className="p-4">Token invalido</div>;
  }

  if (tokenValid === false) {
    return (
      <div className="p-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-red-600">
              Token invalido ou expirado
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (tokenValid === null) {
    return <div className="p-4">Validando token...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-100 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-center mb-8">Complete seu Cadastro</h1>
        <Card>
          <CardHeader>
            <CardTitle>Informacoes de Cadastro</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Nome Completo</label>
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
                  disabled={true}
                />
              </div>
              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading ? "Completando..." : "Completar Cadastro"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
