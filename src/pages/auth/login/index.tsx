import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { authRoute } from "@/modules/services/api/auth";
import { funcaoRoutes } from "@/modules/services/api/funcao";
import { useAuthStore } from "@/modules/services/store/auth-store";
import { loginSchema, type LoginSchema } from "@/modules/validation/login";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import Cookies from "js-cookie";
import { Eye, EyeOff } from "lucide-react";
import { AlertDialogErrorMessage } from "@/components/alert-dialog";
import { mapUser } from "@/lib/mapUser";

export const Login = () => {
  const login = useAuthStore((state) => state.login);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isModalErrorOpen,] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();

  const form = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const onSubmit = async (values: LoginSchema) => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const response = await authRoute.login(values);
      const { user, token } = response;

      const funcao = await funcaoRoutes.getById(user.id_funcao);
      const expirationDate = new Date();
      expirationDate.setDate(expirationDate.getDate() + 1);
      Cookies.set("manufacturing-role", funcao.name_funcao);
      toast.success("Login realizado com sucesso!");
      login(mapUser(user), token);
      const rota = funcao.name_funcao === "ADMINISTRADOR" ? "/" : "/home";
      navigate(rota);

      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error: any) {
      console.log(error.response?.data);

      if(error || error.response?.data?.error === "User not found") {
      toast.error("Credenciais inválidas! Tente novamente.");
      }
      setErrorMessage(error.response?.data?.message || "Erro ao fazer login");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCloseErrorModal = () => {
    setErrorMessage("");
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
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-black">Email</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="Email"
                      className="border-gray-300 focus:border-blue-500"
                      {...field}
                      aria-label="Email"
                      autoComplete="off"
                      disabled={isLoading}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-black">Senha</FormLabel>
                  <FormControl>
                    <div>
                      <Input
                        type={showPassword ? "text" : "password"}
                        placeholder="Senha"
                        className="border-gray-300 focus:border-blue-500"
                        {...field}
                        aria-label="Senha"
                        autoComplete="off"
                        disabled={isLoading}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? (
                          <Eye className="size-5" />
                        ) : (
                          <EyeOff className="size-5" />
                        )}
                      </button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <AlertDialogErrorMessage
              isOpen={isModalErrorOpen}
              message={errorMessage}
              onClose={handleCloseErrorModal}
            />

            <Button
              type="submit"
              className="w-full mt-6 bg-black p-5 text-white"
              disabled={isLoading}
            >
              {isLoading ? "Entrando..." : "Entrar"}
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
