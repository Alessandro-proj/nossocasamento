"use client";

import {
  CalendarHeart,
  CheckCircle2,
  Heart,
  Home,
  Images,
  PiggyBank,
  Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import type { User } from "@/types/planner";

const tutorialItems = [
  {
    title: "Casamento",
    description:
      "Organize categorias, fornecedores, inspirações, tarefas e decisões do grande dia.",
    icon: CalendarHeart
  },
  {
    title: "Nossa casa",
    description:
      "Acompanhe cada ambiente com as cores aprovadas, orçamento, progresso e referências.",
    icon: Home
  },
  {
    title: "Inspirações",
    description:
      "Salve fotos, favorite, comente e compare ideias para decidir tudo com calma.",
    icon: Images
  },
  {
    title: "Financeiro",
    description:
      "Veja valores planejados e reais para casamento e casa em um painel só.",
    icon: PiggyBank
  },
  {
    title: "Tarefas",
    description:
      "Crie próximos passos, defina prioridade e acompanhe o que já foi concluído.",
    icon: CheckCircle2
  }
];

export function WelcomeTutorialModal({
  open,
  currentUser,
  onClose
}: {
  open: boolean;
  currentUser: User;
  onClose: () => void;
}) {
  const isLarissa = currentUser.name === "Larissa";

  return (
    <Modal
      open={open}
      title={isLarissa ? "Oi, minha futura esposa" : `Oi, ${currentUser.name}`}
      description={
        isLarissa
          ? "Esse site foi feito pelo amor da vida dela, para guardar cada sonho, decisão e detalhe do futuro de vocês."
          : "Bem-vindo ao painel de vocês. Aqui fica tudo que transforma o sonho em plano."
      }
      onClose={onClose}
    >
      <div className="grid gap-5">
        <div className="rounded-card border border-gold/25 bg-gold/10 p-4">
          <div className="flex items-start gap-3">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-card bg-ivory text-gold shadow-sm">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-heading text-3xl font-semibold text-ink">
                Como funciona
              </h3>
              <p className="mt-1 text-sm leading-6 text-muted">
                Usem o menu para navegar entre casamento, casa, inspirações,
                escolhas, financeiro, tarefas e história. Tudo que um adicionar
                fica sincronizado para o outro pelo Supabase.
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {tutorialItems.map((item) => {
            const Icon = item.icon;

            return (
              <article
                key={item.title}
                className="rounded-card border border-cocoa/10 bg-white/70 p-4"
              >
                <div className="flex items-start gap-3">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-card bg-linen text-cocoa">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-ink">{item.title}</h4>
                    <p className="mt-1 text-sm leading-5 text-muted">
                      {item.description}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="rounded-card border border-rose/25 bg-rose/10 p-4 text-center">
          <Heart className="mx-auto h-5 w-5 fill-rose text-rose" />
          <p className="mt-2 font-script text-4xl text-cocoa">
            Do sim ao nosso lar.
          </p>
        </div>

        <div className="flex justify-end">
          <Button
            type="button"
            onClick={onClose}
            icon={<Heart className="h-4 w-4 fill-white" />}
          >
            Começar
          </Button>
        </div>
      </div>
    </Modal>
  );
}
