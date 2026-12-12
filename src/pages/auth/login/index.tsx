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
  AlertCircle,
} from "lucide-react";
import { AlertDialogErrorMessage } from "@/components/alert-dialog";
import { mapUser } from "@/lib/mapUser";

const EMPRESA = {
  nome: "EKO — Comércio Geral (SU), Lda",
  nif: "5003862524",
};

export const Login = () => {
  const login = useAuthStore((state) => state.login);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [inlineError, setInlineError] = useState("");
  const [isModalErrorOpen, setIsModalErrorOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [mounted, setMounted] = useState(false);

  const navigate = useNavigate();

  const form = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 100);
    return () => clearTimeout(t);
  }, []);

  const onSubmit = async (values: LoginSchema) => {
    setIsLoading(true);
    setErrorMessage("");
    setInlineError("");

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

      navigate("/home");
    } catch (error: any) {
      const status = error?.response?.status;
      const apiMessage =
        error?.response?.data?.error ||
        error?.response?.data?.message ||
        "";

      // 401 / 403 → erro inline (credenciais / conta inativa)
      if (status === 401 || status === 403) {
        setInlineError(
          status === 403
            ? "Conta desativada. Contacte o administrador."
            : "Email ou senha incorretos."
        );
        return;
      }

      // Outros erros (500, rede, timeout) → modal
      setErrorMessage(apiMessage || "Erro ao fazer login. Tente novamente.");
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
    <div
      className={`w-full max-w-[400px] transition-all duration-700 motion-reduce:transition-none ${
        mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"
      }`}
    >
      {/* Identidade */}
      <div className="flex flex-col items-center mb-8">
        <Logo size="lg" />
        <h1 className="mt-6 text-xl sm:text-2xl font-semibold text-slate-900 tracking-tight text-center">
          Entrar na conta
        </h1>
        <p className="mt-1.5 text-sm text-slate-500 text-center">
          Bem-vindo de volta. Introduz os teus dados.
        </p>
        <p className="mt-3 text-[11px] uppercase tracking-wider text-slate-400 text-center">
          {EMPRESA.nome} • NIF {EMPRESA.nif}
        </p>
        <p className="text-[10px] text-slate-400 text-center">
          Software certificado AGT
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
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
                    className="h-11 rounded-lg border-slate-200 bg-white text-slate-900 placeholder:text-slate-500 focus-visible:border-slate-900 focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors duration-200"
                    {...field}
                    autoComplete="email"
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
                    className="text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors duration-200 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
                  >
                    Esqueceu?
                  </Link>
                </div>
                <FormControl>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      className="h-11 pr-11 rounded-lg border-slate-200 bg-white text-slate-900 placeholder:text-slate-500 focus-visible:border-slate-900 focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors duration-200"
                      {...field}
                      autoComplete="current-password"
                      disabled={isLoading}
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors duration-200 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
                      onClick={() => setShowPassword(!showPassword)}
                      tabIndex={-1}
                      aria-label={
                        showPassword ? "Ocultar senha" : "Mostrar senha"
                      }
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

          {/* Erro inline (401/403) */}
          {inlineError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700"
            >
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{inlineError}</span>
            </div>
          )}

          <AlertDialogErrorMessage
            isOpen={isModalErrorOpen}
            message={errorMessage}
            onClose={handleCloseErrorModal}
          />

          <Button
            type="submit"
            className="group w-full h-11 rounded-lg bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white font-medium text-sm shadow-lg shadow-violet-200 transition-all duration-200 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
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

      {/* Rodapé legal */}
      <p className="mt-6 text-center text-[11px] text-slate-400">
        Ao entrar, concordas com os{" "}
        <Link
          to="/termos"
          className="underline hover:text-slate-600 transition-colors"
        >
          Termos de Uso
        </Link>{" "}
        e a{" "}
        <Link
          to="/privacidade"
          className="underline hover:text-slate-600 transition-colors"
        >
          Política de Privacidade
        </Link>
        .
      </p>
    </div>
  );
};