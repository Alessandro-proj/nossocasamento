"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CalendarHeart,
  Eye,
  EyeOff,
  Gem,
  Heart,
  Home,
  Leaf,
  Loader2,
  Lock,
  Mail,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Sparkles
} from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { usePlanner } from "@/components/layout/planner-provider";

function LoadingScreen({ ready }: { ready: boolean }) {
  return (
    <main className="relative grid min-h-screen overflow-hidden bg-[linear-gradient(135deg,#fffdf9_0%,#faf7f2_46%,#f2e7da_100%)] px-6 text-center">
      <Leaf className="absolute left-8 top-10 h-24 w-24 -rotate-45 text-sage/30" />
      <Leaf className="absolute bottom-10 right-10 h-28 w-28 rotate-45 text-gold/25" />
      <div className="absolute inset-x-10 top-8 h-px bg-gradient-to-r from-transparent via-gold/45 to-transparent" />
      <div className="absolute inset-x-10 bottom-8 h-px bg-gradient-to-r from-transparent via-gold/45 to-transparent" />

      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}
        className="m-auto grid w-full max-w-md justify-items-center gap-6"
      >
        <div className="relative grid h-24 w-24 place-items-center rounded-full border border-gold/35 bg-ivory shadow-glow">
          <motion.span
            className="absolute inset-2 rounded-full border border-gold/25"
            animate={{ rotate: 360 }}
            transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
          />
          <Home className="h-10 w-10 text-gold" />
          <Heart className="absolute h-5 w-5 fill-rose text-rose" />
        </div>

        <div>
          <p className="font-script text-6xl text-gold">
            Alessandro & Larissa
          </p>
          <h1 className="mt-1 font-heading text-4xl font-semibold text-ink">
            Do Sim ao Nosso Lar
          </h1>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full border border-gold/25 bg-white/70">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-gold via-rose to-cocoa"
            initial={{ width: "14%" }}
            animate={{ width: ready ? "100%" : ["18%", "62%", "86%"] }}
            transition={{
              duration: ready ? 0.45 : 1.7,
              repeat: ready ? 0 : Infinity,
              repeatType: "mirror",
              ease: "easeInOut"
            }}
          />
        </div>

        <p className="text-sm font-semibold text-muted">
          {ready
            ? "Abrindo o planejamento de vocês..."
            : "Sincronizando lembranças, sonhos e próximos passos..."}
        </p>
      </motion.section>
    </main>
  );
}

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data, currentUser, ready, login, error: providerError } = usePlanner();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [introDone, setIntroDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const neutralProviderError =
    providerError?.toLowerCase().includes("sessão expirou") ||
    providerError?.toLowerCase().includes("sessao expirou");
  const visibleError = error ?? (neutralProviderError ? null : providerError);

  useEffect(() => {
    if (ready && currentUser) {
      router.replace(searchParams.get("next") || "/");
    }
  }, [currentUser, ready, router, searchParams]);

  useEffect(() => {
    const timer = window.setTimeout(() => setIntroDone(true), 1850);

    return () => window.clearTimeout(timer);
  }, []);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    const result = await login(email, password);

    setSubmitting(false);

    if (!result.success) {
      setError(result.error);
      return;
    }

    window.sessionStorage.setItem("showWelcomeTutorial", "1");
    router.replace(searchParams.get("next") || "/");
  }

  if (!introDone || !ready) {
    return <LoadingScreen ready={ready} />;
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[linear-gradient(90deg,#fffdf9_0%,#faf7f2_49.8%,#eadbc7_50%,#fffaf2_50.2%,#f5eadc_100%)] px-3 py-4 sm:px-6 sm:py-6 lg:px-10">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.86)_0%,rgba(255,255,255,0)_31%),linear-gradient(245deg,rgba(255,255,255,0.72)_0%,rgba(255,255,255,0)_32%)]" />
      <Leaf className="pointer-events-none absolute -left-3 bottom-16 h-28 w-28 -rotate-45 text-sage/35 sm:h-36 sm:w-36" />
      <Leaf className="pointer-events-none absolute right-5 top-0 h-32 w-32 rotate-45 text-sage/35 sm:h-44 sm:w-44" />
      <Leaf className="pointer-events-none absolute bottom-2 right-12 h-20 w-20 -rotate-12 text-gold/25 sm:h-28 sm:w-28" />

      <section className="relative z-10 mx-auto grid max-w-7xl items-center gap-5 lg:min-h-[calc(100vh-3rem)] lg:grid-cols-[0.95fr_1.05fr] lg:gap-8 xl:gap-16">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid justify-items-center px-1 py-3 text-center sm:px-8 sm:py-8 lg:py-12"
        >
          <div className="relative grid h-12 w-12 place-items-center text-gold sm:h-16 sm:w-16">
            <Home className="h-10 w-10 stroke-[1.5] sm:h-14 sm:w-14" />
            <Heart className="absolute h-5 w-5 text-gold sm:h-6 sm:w-6" />
          </div>

          <div className="mt-2 sm:mt-4">
            <p className="font-script text-5xl leading-none text-gold sm:text-6xl md:text-7xl">
              Bem-vindos
            </p>
            <h1 className="mt-1 font-heading text-4xl font-semibold leading-none text-ink sm:text-5xl md:text-7xl">
              ao nosso futuro
            </h1>
          </div>

          <div className="mt-5 flex w-full max-w-md items-center gap-4 text-gold sm:mt-8">
            <span className="h-px flex-1 bg-gold/45" />
            <Heart className="h-5 w-5 text-gold" />
            <span className="h-px flex-1 bg-gold/45" />
          </div>

          <p className="mt-4 max-w-xl text-sm leading-6 text-muted sm:mt-6 sm:text-lg sm:leading-8">
            Um espaço particular para planejarmos juntos o nosso casamento e o
            nosso lar.
          </p>

          <div className="mt-6 hidden justify-items-center text-gold sm:grid">
            <Sparkles className="mb-2 h-5 w-5" />
            <div className="relative h-24 w-64">
              <Home className="absolute left-1/2 top-4 h-20 w-20 -translate-x-1/2 stroke-[1.1]" />
              <Heart className="absolute left-1/2 top-12 h-4 w-4 -translate-x-1/2" />
              <Leaf className="absolute bottom-1 left-12 h-14 w-14 -rotate-45" />
              <Leaf className="absolute bottom-1 right-12 h-14 w-14 rotate-45" />
            </div>
          </div>

          <div className="mt-4 grid w-full max-w-xl grid-cols-3 overflow-hidden rounded-card border border-gold/20 bg-ivory/75 shadow-soft backdrop-blur sm:mt-6">
            <div className="grid min-h-24 place-items-center gap-1 border-r border-gold/20 px-2 py-3 sm:min-h-28 sm:px-3 sm:py-4">
              <Lock className="h-6 w-6 text-gold sm:h-7 sm:w-7" />
              <p className="text-xs font-semibold text-ink sm:text-sm">Privado</p>
              <p className="text-xs leading-5 text-muted">Apenas para nós</p>
            </div>
            <div className="grid min-h-24 place-items-center gap-1 border-r border-gold/20 px-2 py-3 sm:min-h-28 sm:px-3 sm:py-4">
              <RefreshCw className="h-6 w-6 text-gold sm:h-7 sm:w-7" />
              <p className="text-xs font-semibold text-ink sm:text-sm">Sincronizado</p>
              <p className="text-xs leading-5 text-muted">Sempre atualizado</p>
            </div>
            <div className="grid min-h-24 place-items-center gap-1 px-2 py-3 sm:min-h-28 sm:px-3 sm:py-4">
              <Heart className="h-6 w-6 text-gold sm:h-7 sm:w-7" />
              <p className="text-xs font-semibold text-ink sm:text-sm">Feito com amor</p>
              <p className="text-xs leading-5 text-muted">
                Para o nosso futuro
              </p>
            </div>
          </div>

          <p className="mt-4 font-script text-4xl text-gold sm:mt-7 sm:text-5xl">
            Alessandro & Larissa
          </p>
          <Heart className="mt-2 h-4 w-4 fill-gold text-gold" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12 }}
          className="grid gap-7"
        >
          <form
            className="relative overflow-hidden rounded-card border border-white/85 bg-ivory/95 p-5 shadow-[0_24px_70px_rgba(48,43,40,0.16)] backdrop-blur sm:p-6 md:p-9 lg:p-11"
            onSubmit={onSubmit}
          >
            <Leaf className="pointer-events-none absolute -right-5 -top-4 h-28 w-28 rotate-45 text-sage/25" />

            <div className="mb-6 flex items-center gap-4 sm:mb-8 sm:gap-5">
              <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-rose/35 bg-rose/25 text-cocoa shadow-glow sm:h-16 sm:w-16">
                <Heart className="h-6 w-6 fill-cocoa text-cocoa sm:h-7 sm:w-7" />
              </div>
              <div>
                <h2 className="font-heading text-3xl font-semibold leading-tight text-ink sm:text-4xl md:text-5xl">
                  Entrar no planejamento
                </h2>
                <p className="mt-1 text-sm text-muted sm:text-base">
                  Use uma das duas contas criadas no Supabase.
                </p>
              </div>
            </div>

            <div className="grid gap-5">
              <label className="grid gap-2 text-sm font-semibold text-ink">
                E-mail
                <span className="relative">
                  <Mail className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="nome@exemplo.com"
                    className="h-14 w-full rounded-card border border-cocoa/20 bg-white/85 py-3 pl-14 pr-4 text-base text-ink shadow-inner outline-none transition placeholder:text-muted/70 focus:border-gold focus:bg-white"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                </span>
              </label>

              <label className="grid gap-2 text-sm font-semibold text-ink">
                Senha
                <span className="relative">
                  <Lock className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    placeholder="••••••••"
                    className="h-14 w-full rounded-card border border-cocoa/20 bg-white/85 py-3 pl-14 pr-14 text-base text-ink shadow-inner outline-none transition placeholder:text-muted/70 focus:border-gold focus:bg-white"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                  <button
                    type="button"
                    className="absolute right-4 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-muted transition hover:bg-cocoa/10 hover:text-ink"
                    onClick={() => setShowPassword((current) => !current)}
                    aria-label={showPassword ? "Ocultar senha" : "Exibir senha"}
                    title={showPassword ? "Ocultar senha" : "Exibir senha"}
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </span>
              </label>
            </div>

            {visibleError ? (
              <div className="mt-5 flex gap-3 rounded-card border border-rose/45 bg-rose/15 p-4 text-sm font-semibold text-cocoa">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                <p>{visibleError}</p>
              </div>
            ) : null}

            <Button
              type="submit"
              className="mt-6 h-14 w-full bg-[linear-gradient(90deg,#302b28,#4d3425)] text-base shadow-[0_16px_35px_rgba(48,43,40,0.2)] hover:bg-cocoa"
              disabled={submitting}
              icon={
                submitting ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Lock className="h-5 w-5" />
                )
              }
            >
              {submitting ? "Entrando..." : "Entrar"}
            </Button>

            <div className="mt-7 flex items-center gap-4 text-gold/70">
              <span className="h-px flex-1 bg-gold/25" />
              <Heart className="h-5 w-5" />
              <span className="h-px flex-1 bg-gold/25" />
            </div>

            <p className="mt-5 flex items-center justify-center gap-3 text-center text-sm text-muted">
              <ShieldCheck className="h-5 w-5 text-muted/70" />
              Seus dados estão protegidos e são apenas nossos.
              <Heart className="hidden h-5 w-5 text-rose/70 sm:block" />
            </p>
          </form>

          <div className="grid grid-cols-3 items-center text-center text-muted">
            <div className="grid justify-items-center gap-1 px-3">
              <CalendarHeart className="h-8 w-8 text-gold/70 sm:h-9 sm:w-9" />
              <p className="font-heading text-lg font-semibold sm:text-xl">DATA</p>
              <p className="font-heading text-3xl text-cocoa">?</p>
            </div>
            <div className="grid justify-items-center gap-1 border-x border-gold/25 px-3">
              <Gem className="h-8 w-8 text-gold/70 sm:h-9 sm:w-9" />
              <p className="font-heading text-3xl font-semibold text-cocoa sm:text-4xl">
                {data.settings.weddingYear}
              </p>
            </div>
            <div className="grid justify-items-center gap-1 px-3">
              <MapPin className="h-8 w-8 text-gold/70 sm:h-9 sm:w-9" />
              <p className="font-heading text-lg font-semibold sm:text-xl">LOCAL</p>
              <p className="font-heading text-3xl text-cocoa">?</p>
            </div>
          </div>
        </motion.div>
      </section>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoadingScreen ready={false} />}>
      <LoginContent />
    </Suspense>
  );
}
