import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { Link } from "wouter";

export default function Home() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <nav className="bg-white shadow">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-blue-600">Networking</h1>
          <div className="space-x-4">
            {user ? (
              <>
                <span className="text-gray-700">Bem-vindo, {user.name="admin"}</span>
                {user.role == "admin" && <Link href="/admin"><Button variant="outline">Admin</Button></Link>}
                <Link href="/indicacoes"><Button variant="outline">Indicacoes</Button></Link>
                <Button onClick={logout} variant="outline">Sair</Button>
              </>
            ) : (
              <Button onClick={() => window.location.href = getLoginUrl()}>Login</Button>
            )}
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">Plataforma de Networking</h2>
          <p className="text-lg text-gray-600 mb-8">Conecte-se com profissionais e gere oportunidades</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <h3 className="text-xl font-bold mb-4">Participar</h3>
            <p className="text-gray-600 mb-4">Manifeste seu interesse</p>
            <Link href="/intencao"><Button className="w-full">Submeter Intencao</Button></Link>
          </div>

          <div className="bg-white rounded-lg shadow p-6 text-center">
            <h3 className="text-xl font-bold mb-4">Indicacoes</h3>
            <p className="text-gray-600 mb-4">Indique oportunidades</p>
            <Link href="/indicacoes"><Button className="w-full">Ver Indicacoes</Button></Link>
            {/* {user ? (
              <Link href="/indicacoes"><Button className="w-full">Ver Indicacoes</Button></Link>
            ) : (
              <Button onClick={() => window.location.href = getLoginUrl()} className="w-full">Login</Button>
            )} */}
          </div>

          <div className="bg-white rounded-lg shadow p-6 text-center">
            <h3 className="text-xl font-bold mb-4">Administracao</h3>
            <p className="text-gray-600 mb-4">Gerenciar intencoes</p>
            <Link href="/admin"><Button className="w-full">Ir para Admin</Button></Link>
            {/* {user?.role === "admin" ? (
              <Link href="/admin"><Button className="w-full">Ir para Admin</Button></Link>
            ) : (
              <Button disabled className="w-full">Somente Admin</Button>
            )} */}
          </div>
        </div>
      </main>
    </div>
  );
}
