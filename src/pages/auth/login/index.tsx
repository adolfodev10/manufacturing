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
  Shield, 
  CheckCircle2,
  LoaderCircle,
  ArrowRight
} from "lucide-react";
import { AlertDialogErrorMessage } from "@/components/alert-dialog";
import { mapUser } from "@/lib/mapUser";

export const Login = () => {
  const login = useAuthStore((state) => state.login);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isModalErrorOpen, setIsModalErrorOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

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
      document.querySelector('.login-container')?.classList.add('animate-in');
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

      let rota = user.role === "ADMINISTRADOR" ? "/dashboard" : "/dashboard";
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
    <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-br from-slate-50 via-white to-indigo-50/30 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-indigo-100 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-100 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-50 rounded-full mix-blend-multiply filter blur-3xl opacity-20" />
        
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-indigo-200 to-transparent" />
        <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-indigo-200 to-transparent" />
      </div>

      <div className="login-container w-full max-w-md transform transition-all duration-700 opacity-0 translate-y-8 animate-in">
        <div className="relative bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl shadow-indigo-500/10 border border-white/20 p-8 md:p-10">
          <div className="absolute -top-3 -right-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-lg shadow-indigo-500/30 flex items-center gap-1.5">
            <Shield className="w-3 h-3" />
            SEGURO
          </div>

          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <div className="relative">
                <div className="absolute -inset-1 " />
                <div className="relative p-3 ">
                  <Logo />
                </div>
              </div>
            </div>
            
            <h1 className="text-2xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
              Bem-vindo de volta
            </h1>
            <p className="text-sm text-slate-500 mt-1.5">
              Acesse sua conta para continuar
            </p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-slate-700 font-medium text-sm">
                      Email
                    </FormLabel>
                    <FormControl>
                      <div className="relative group">
                        <Input
                          type="email"
                          placeholder="seu@email.com"
                          className="h-11 pl-4 pr-4 border-slate-200 bg-slate-50/50 focus:bg-white focus:border-indigo-500 focus:ring-indigo-500/20 transition-all duration-200 rounded-xl placeholder:text-slate-400"
                          {...field}
                          aria-label="Email"
                          autoComplete="off"
                          disabled={isLoading}
                          onFocus={() => setIsFocused(true)}
                          onBlur={() => setIsFocused(false)}
                        />
                        <div className={`absolute inset-0 rounded-xl transition-all duration-300 pointer-events-none ${isFocused ? 'ring-2 ring-indigo-500/20 ring-offset-0' : ''}`} />
                      </div>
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
                    <FormLabel className="text-slate-700 font-medium text-sm">
                      Senha
                    </FormLabel>
                    <FormControl>
                      <div className="relative group">
                        <Input
                          type={showPassword ? "text" : "password"}
                          placeholder="••••••••"
                          className="h-11 pl-4 pr-12 border-slate-200 bg-slate-50/50 focus:bg-white focus:border-indigo-500 focus:ring-indigo-500/20 transition-all duration-200 rounded-xl placeholder:text-slate-400"
                          {...field}
                          aria-label="Senha"
                          autoComplete="off"
                          disabled={isLoading}
                        />
                        <button
                          type="button"
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors duration-200"
                          onClick={() => setShowPassword(!showPassword)}
                          tabIndex={-1}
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

              <div className="flex justify-end">
                <Link
                  to="/auth/forgot-password"
                  className="text-xs text-indigo-600 hover:text-indigo-700 hover:underline transition-colors duration-200 font-medium"
                >
                  Esqueceu sua senha?
                </Link>
              </div>

              <Button
                type="submit"
                className="w-full h-11 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold rounded-xl shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/40 transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <LoaderCircle className="w-5 h-5 animate-spin" />
                    Entrando...
                  </>
                ) : (
                  <>
                    Entrar
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </Button>
            </form>
          </Form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
            </div>
          </div>
        </div>

        <div className="text-center mt-6">
          <p className="text-xs text-slate-400/80">
            © {new Date().getFullYear()} EKO - Comércio Geral (SU), LDA. Todos os direitos reservados.
          </p>
        </div>
      </div>

      <style>{`
        .animate-in {
          opacity: 1 !important;
          transform: translateY(0) !important;
        }
        @keyframes pulse-slow {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 0.6; }
        }
        .animate-pulse {
          animation: pulse-slow 4s ease-in-out infinite;
        }
        .delay-1000 {
          animation-delay: 1000ms;
        }
      `}</style>
    </div>
  );
};