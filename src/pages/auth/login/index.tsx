import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Link } from "react-router-dom";

export const Login = () => {
  const [loading, setLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => setLoading(false), 2000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-full border rounded-xl p-11">
        <h1 className="font-bold text-xl text-center">Bem-vindo ao</h1>
        <div className="m-auto flex flex-col text-center justify-center items-center">
          <Logo />
        </div>
        <p className="text-center mt-2">Seu sistema de manufaturação</p>

        <p className="text-gray-500 text-center mb-6">
          Acesse sua conta para continuar
        </p>

        <form onSubmit={handleLogin} className="space-y-4">
          <Input
            type="email"
            placeholder="Email"
            className="border-gray-300 focus:border-blue-500"
            required
          />
          <Input
            type="password"
            placeholder="Senha"
            className="border-gray-300 focus:border-blue-500"
            required
          />

          <Button
            type="submit"
            className="w-full mt-6 bg-black p-5 text-white"
            disabled={loading}
          >
            {loading ? "Entrando..." : "Entrar"}
          </Button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-4">
          Não tem uma conta?{" "}
          <Link to="/auth/register" className="text-black hover:underline">
            Cadastre-se
          </Link>
        </p>
      </div>
    </div>
  );
};
