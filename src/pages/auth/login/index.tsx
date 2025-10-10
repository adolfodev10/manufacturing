import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { mapUser } from "@/lib/mapUser";
import { authRoute } from "@/modules/services/api/auth";
import { funcaoRoutes } from "@/modules/services/api/funcao";
import { useAuthStore } from "@/modules/services/store/auth-store";
import { loginSchema, type LoginSchema } from "@/modules/validation/login";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";

export const Login = () => {
  const { logout, login } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const form = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
  },
  });

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const onLoad = async (values: LoginSchema) => {
    const response = await authRoute.login(values);
    const { user, token } = response;

    const entity = await funcaoRoutes.getById(user.id_funcao);
    if (!user || (!token && !entity)) {
      toast.error("Credenciais inválidas.");
      return;
    }
    const rota = entity.name_funcao === "ADMINISTRADOR" ? "/home" : "/";
    login(mapUser(user), token);
    navigate(rota);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      logout();
      navigate("/auth/login");
    }, 500);

    return () => clearTimeout(timer);
  }, [logout, navigate, onLoad]);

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
<Form {...form}>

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
</Form>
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
