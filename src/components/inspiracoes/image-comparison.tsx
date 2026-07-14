"use client";

import { CheckCircle2, HeartHandshake } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { usePlanner } from "@/components/layout/planner-provider";
import { cn } from "@/lib/cn";

export function ImageComparison() {
  const { data, currentUser, castVote, setOfficialVoteChoice } = usePlanner();
  const vote = data.votes[0];
  const optionA = data.inspirations.find((item) => item.id === vote?.optionAId);
  const optionB = data.inspirations.find((item) => item.id === vote?.optionBId);

  if (!vote || !optionA || !optionB) {
    return null;
  }

  const sameVote =
    vote.votes.Alessandro &&
    vote.votes.Larissa &&
    vote.votes.Alessandro === vote.votes.Larissa;
  const differentVote =
    vote.votes.Alessandro &&
    vote.votes.Larissa &&
    vote.votes.Alessandro !== vote.votes.Larissa;

  const options = [
    { key: "A" as const, inspiration: optionA },
    { key: "B" as const, inspiration: optionB }
  ];

  return (
    <section className="rounded-card border border-white/70 bg-ivory p-5 shadow-soft">
      <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold">
            Comparador de ideias
          </p>
          <h2 className="mt-1 font-heading text-3xl font-semibold text-ink">
            {vote.question}
          </h2>
        </div>
        <StatusBadge tone={sameVote ? "sage" : differentVote ? "rose" : "gold"}>
          {sameVote
            ? "Vocês fizeram a mesma escolha!"
            : differentVote
              ? "Ainda precisa ser conversado"
              : "Aguardando votos"}
        </StatusBadge>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {options.map(({ key, inspiration }) => (
          <article
            key={key}
            className={cn(
              "overflow-hidden rounded-card border bg-linen",
              vote.officialChoiceId === inspiration.id
                ? "border-gold shadow-glow"
                : "border-cocoa/10"
            )}
          >
            <img
              src={inspiration.imageUrl}
              alt={inspiration.title}
              className="h-56 w-full object-cover sm:h-72"
            />
            <div className="p-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <StatusBadge tone="dark">Opção {key}</StatusBadge>
                {vote.officialChoiceId === inspiration.id ? (
                  <StatusBadge tone="gold">Escolha oficial</StatusBadge>
                ) : null}
              </div>
              <h3 className="font-heading text-2xl font-semibold text-ink">
                {inspiration.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-muted">
                {inspiration.description}
              </p>
              <div className="mt-4">
                <Button
                  className="w-full"
                  variant={
                    currentUser && vote.votes[currentUser.name] === key
                      ? "primary"
                      : "secondary"
                  }
                  onClick={() =>
                    castVote(vote.id, currentUser?.name ?? "Alessandro", key)
                  }
                >
                  Minha escolha é {key}
                </Button>
              </div>
              <Button
                variant="ghost"
                className="mt-3 w-full"
                onClick={() => setOfficialVoteChoice(vote.id, inspiration.id)}
                icon={<CheckCircle2 className="h-4 w-4" />}
              >
                Marcar como escolha oficial
              </Button>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-5 rounded-card bg-sage/15 p-4 text-sm leading-6 text-ink">
        <div className="flex items-start gap-3">
          <HeartHandshake className="mt-0.5 h-5 w-5 text-sage" />
          <p>
            {sameVote
              ? `${vote.votes.Alessandro === "A" ? "Alessandro e Larissa escolheram a opção A." : "Alessandro e Larissa escolheram a opção B."} Vocês fizeram a mesma escolha!`
              : differentVote
                ? `Alessandro escolheu a opção ${vote.votes.Alessandro}. Larissa escolheu a opção ${vote.votes.Larissa}. Essa decisão ainda precisa ser conversada.`
                : "Escolham com calma. A decisão pode virar escolha oficial quando fizer sentido para os dois."}
          </p>
        </div>
      </div>
    </section>
  );
}
