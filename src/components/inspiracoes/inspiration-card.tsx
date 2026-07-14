"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Edit3,
  Heart,
  MessageCircle,
  Send,
  Sparkles,
  Star,
  Trash2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { formTextareaClassName } from "@/components/ui/form-field";
import { StatusBadge } from "@/components/ui/status-badge";
import { usePlanner } from "@/components/layout/planner-provider";
import type { Inspiration } from "@/types/planner";
import { formatDate } from "@/utils/format";
import { cn } from "@/lib/cn";

export function InspirationCard({
  inspiration,
  categoryLabel,
  onFavorite,
  onChoose,
  onEdit,
  onDelete,
  compact = false
}: {
  inspiration: Inspiration;
  categoryLabel: string;
  onFavorite: () => void;
  onChoose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  compact?: boolean;
}) {
  const { data, currentUser, addComment, deleteComment } = usePlanner();
  const [comment, setComment] = useState("");
  const [commentsOpen, setCommentsOpen] = useState(false);
  const comments = data.comments.filter(
    (item) => item.inspirationId === inspiration.id
  );

  async function submitComment() {
    const content = comment.trim();
    if (!content) {
      return;
    }

    await addComment(inspiration.id, content);
    setComment("");
    setCommentsOpen(true);
  }

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="overflow-hidden rounded-card border border-white/70 bg-ivory shadow-sm transition hover:-translate-y-0.5 hover:shadow-soft"
    >
      <div className="relative">
        <img
          src={inspiration.imageUrl}
          alt={inspiration.title}
          className={cn(
            "w-full object-cover",
            compact ? "h-44 sm:h-48" : "max-h-[480px] min-h-52 sm:min-h-64"
          )}
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          {inspiration.chosen ? (
            <StatusBadge tone="gold">Escolhido pelo casal</StatusBadge>
          ) : null}
          {inspiration.favoritedBy.includes("Alessandro") ? (
            <StatusBadge tone="dark">Favorito de Alessandro</StatusBadge>
          ) : null}
          {inspiration.favoritedBy.includes("Larissa") ? (
            <StatusBadge tone="rose">Favorito de Larissa</StatusBadge>
          ) : null}
        </div>
      </div>
      <div className="p-4">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <StatusBadge tone={inspiration.type === "casamento" ? "rose" : "sage"}>
            {inspiration.type === "casamento" ? "Casamento" : "Casa"}
          </StatusBadge>
          <StatusBadge>{categoryLabel}</StatusBadge>
        </div>
        <h3 className="font-heading text-2xl font-semibold leading-tight text-ink">
          {inspiration.title}
        </h3>
        <p className="mt-2 text-sm leading-6 text-muted">
          {inspiration.description}
        </p>
        {inspiration.notes ? (
          <p className="mt-3 rounded-card bg-linen p-3 text-sm leading-6 text-cocoa">
            {inspiration.notes}
          </p>
        ) : null}
        <div className="mt-4 flex flex-wrap gap-2">
          {inspiration.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-card bg-cocoa/10 px-2.5 py-1 text-xs font-semibold text-cocoa"
            >
              #{tag}
            </span>
          ))}
        </div>
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-cocoa/10 pt-4 text-xs text-muted">
          <span>{inspiration.author} adicionou</span>
          <span>{formatDate(inspiration.createdAt.slice(0, 10))}</span>
        </div>
        <div className="mt-4 grid grid-cols-5 gap-1.5 sm:gap-2">
          <Button
            variant="secondary"
            className="h-11 min-h-11 px-0"
            onClick={onFavorite}
            aria-label="Favoritar"
            title="Favoritar"
          >
            <Heart
              className={cn(
                "h-4 w-4",
                inspiration.favoritedBy.length > 0 && "fill-rose text-rose"
              )}
            />
          </Button>
          <Button
            variant="secondary"
            className="h-11 min-h-11 px-0"
            onClick={onChoose}
            aria-label="Marcar como escolha"
            title="Marcar como escolha"
          >
            {inspiration.chosen ? (
              <CheckCircle2 className="h-4 w-4 text-sage" />
            ) : (
              <Star className="h-4 w-4" />
            )}
          </Button>
          <Button
            variant="ghost"
            className="h-11 min-h-11 px-0"
            onClick={onEdit}
            aria-label="Editar"
            title="Editar"
          >
            <Edit3 className="h-4 w-4" />
          </Button>
          <Button
            variant="danger"
            className="h-11 min-h-11 px-0"
            onClick={onDelete}
            aria-label="Excluir"
            title="Excluir"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            className="h-11 min-h-11 px-0"
            disabled
            aria-label="Inspiração"
            title="Inspiração"
          >
            <Sparkles className="h-4 w-4" />
          </Button>
        </div>
        <div className="mt-4 border-t border-cocoa/10 pt-4">
          <button
            type="button"
            className="flex w-full items-center justify-between gap-3 text-left text-sm font-bold text-ink"
            onClick={() => setCommentsOpen((current) => !current)}
          >
            <span className="inline-flex items-center gap-2">
              <MessageCircle className="h-4 w-4 text-gold" />
              Comentários
            </span>
            <span className="rounded-card bg-linen px-2 py-1 text-xs text-muted">
              {comments.length}
            </span>
          </button>

          {commentsOpen ? (
            <div className="mt-3 grid gap-3">
              {comments.length > 0 ? (
                comments.map((item) => (
                  <div key={item.id} className="rounded-card bg-linen p-3">
                    <div className="mb-1 flex items-center justify-between gap-3">
                      <p className="text-xs font-bold text-cocoa">
                        {item.author}
                      </p>
                      {currentUser?.id === item.authorId ? (
                        <button
                          type="button"
                          className="text-red-600"
                          onClick={() => deleteComment(item)}
                          aria-label="Excluir comentário"
                          title="Excluir comentário"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      ) : null}
                    </div>
                    <p className="text-sm leading-6 text-muted">{item.content}</p>
                  </div>
                ))
              ) : (
                <p className="rounded-card bg-linen p-3 text-sm text-muted">
                  Ainda não há comentários nesta inspiração.
                </p>
              )}
              <div className="grid gap-2">
                <textarea
                  rows={2}
                  className={formTextareaClassName}
                  placeholder="Escrever comentário..."
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                />
                <Button
                  type="button"
                  variant="secondary"
                  onClick={submitComment}
                  icon={<Send className="h-4 w-4" />}
                >
                  Comentar
                </Button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </motion.article>
  );
}
