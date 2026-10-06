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
import { useAuthStore } from "@/modules/services/store/auth-store";
import { loginSchema, type LoginSchema } from "@/modules/validation/login";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import Cookies from "js-cookie";
import {
  Eye,
  EyeOff,
  CheckCircle2,
  LoaderCircle,
  ArrowRight,
} from "lucide-react";
import { AlertDialogErrorMessage } from "@/components/alert-dialog";
import { mapUser } from "@/lib/mapUser";

export const Login = () => {
  const login = useAuthStore((state) => state.login);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isModalErrorOpen, setIsModalErrorOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();

  const form = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      document.querySelector(".login-container")?.classList.add("animate-in");
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  const onSubmit = async (values: LoginSchema) => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const response = await authRoute.login(values);
      const { user, token } = response;

      const expirationDate = new Date();
      expirationDate.setDate(expirationDate.getDate() + 1);
      Cookies.set("manufacturing-role", user.role);
      Cookies.set("manufacturing-token", token, { expires: expirationDate });

      toast.success("Login realizado com sucesso!", {
        icon: <CheckCircle2 className="w-5 h-5 text-green-500" />,
        duration: 3000,
      });

      login(mapUser(user), token);

      if (user.must_change_password) {
        toast.info("Defina sua nova senha para continuar.", { duration: 4000 });
        navigate("/auth/change-password");
        return;
      }

      let rota = "/home";
      navigate(rota);
    } catch (error: any) {
      if (error || error.response?.data?.error === "User not found") {
        toast.error("Credenciais inválidas! Tente novamente.");
      }
      setErrorMessage(error.response?.data?.message || "Erro ao fazer login");
      setIsModalErrorOpen(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCloseErrorModal = () => {
    setErrorMessage("");
    setIsModalErrorOpen(false);
  };

  return (
    <div className="login-container opacity-0 translate-y-3 transition-all duration-700 w-full max-w-[400px] py-10">
      <div className="flex flex-col items-center mb-8">
        <Logo />
        <h1 className="mt-6 text-2xl font-semibold text-slate-900 tracking-tight">
          Entrar na conta
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">
          Bem-vindo de volta. Introduz os teus dados.
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-slate-700">
                  Email
                </FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    placeholder="nome@empresa.com"
                    className="h-11 rounded-lg border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus-visible:border-slate-900 focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors duration-200"
                    {...field}
                    aria-label="Email"
                    autoComplete="off"
                    disabled={isLoading}
                  />
                </FormControl>
                <FormMessage className="text-red-500 text-xs" />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <div className="flex items-center justify-between">
                  <FormLabel className="text-sm font-medium text-slate-700">
                    Senha
                  </FormLabel>
                  <Link
                    to="/auth/forgot-password"
                    className="text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors duration-200"
                  >
                    Esqueceu?
                  </Link>
                </div>
                <FormControl>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      className="h-11 pr-11 rounded-lg border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus-visible:border-slate-900 focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors duration-200"
                      {...field}
                      aria-label="Senha"
                      autoComplete="off"
                      disabled={isLoading}
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors duration-200"
                      onClick={() => setShowPassword(!showPassword)}
                      tabIndex={-1}
                      aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </FormControl>
                <FormMessage className="text-red-500 text-xs" />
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
            className="group w-full h-11 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-medium text-sm transition-all duration-200 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <LoaderCircle className="w-4 h-4 animate-spin mr-2" />
                Entrando...
              </>
            ) : (
              <>
                Entrar
                <ArrowRight className="w-4 h-4 ml-2 transition-transform duration-200 group-hover:translate-x-0.5" />
              </>
            )}
          </Button>
        </form>
      </Form>

      <style>{`
        .animate-in {
          opacity: 1 !important;
          transform: translateY(0) !important;
        }
      `}</style>
    </div>
  );
};