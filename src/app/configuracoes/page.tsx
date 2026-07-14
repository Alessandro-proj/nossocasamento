"use client";

import { ChangeEvent, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Download,
  Eye,
  EyeOff,
  FileUp,
  RefreshCcw,
  Save,
  Trash2
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { usePlanner } from "@/components/layout/planner-provider";
import { Button } from "@/components/ui/button";
import {
  formCheckboxClassName,
  formInputClassName,
  formTextareaClassName
} from "@/components/ui/form-field";
import { PageHeader } from "@/components/ui/page-header";
import { storageService } from "@/services/storage-service";
import type { PlannerData } from "@/types/planner";

const schema = z.object({
  coupleName: z.string().min(3),
  relationshipDate: z.string().min(1),
  weddingDate: z.string().optional(),
  weddingYear: z.string().min(4),
  mainPhrase: z.string().min(10),
  coverImage: z.string().min(1),
  currency: z.string().min(3),
  theme: z.string().min(3),
  showValues: z.boolean()
});

type FormValues = z.infer<typeof schema>;

export default function SettingsPage() {
  const {
    data,
    updateSettings,
    replaceData,
    resetData,
    signOut
  } = usePlanner();
  const [hasLocalData, setHasLocalData] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting, isDirty }
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: data.settings
  });

  useEffect(() => {
    reset(data.settings);
  }, [data.settings, reset]);

  useEffect(() => {
    setHasLocalData(storageService.hasLocalPlannerData());
  }, []);

  function onSubmit(values: FormValues) {
    return updateSettings({
      ...values,
      weddingDate: values.weddingDate ?? ""
    });
  }

  function exportBackup() {
    const backup: PlannerData = {
      ...data,
      inspirations: data.inspirations.map((inspiration) => ({
        ...inspiration,
        imageUrl: inspiration.storagePath ? "" : inspiration.imageUrl
      })),
      timelineEvents: data.timelineEvents.map((event) => ({
        ...event,
        imageUrl: event.imageUrl.startsWith("http") ? "" : event.imageUrl
      }))
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], {
      type: "application/json"
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "do-sim-ao-nosso-lar-backup.json";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function importBackup(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as PlannerData;
        const confirmed = window.confirm(
          `Importar backup com ${parsed.inspirations?.length ?? 0} inspirações, ${parsed.tasks?.length ?? 0} tarefas e ${parsed.budgetItems?.length ?? 0} itens financeiros? Os dados atuais não serão apagados.`
        );

        if (confirmed) {
          await replaceData(parsed);
          window.alert("Backup importado. Registros duplicados foram ignorados.");
        }
      } catch {
        window.alert("Não foi possível importar o backup. Verifique o arquivo JSON.");
      }
    };
    reader.readAsText(file);
    event.target.value = "";
  }

  async function migrateLocalData() {
    const localData = storageService.readLocalPlannerData();

    if (!localData) {
      window.alert("Não encontrei dados locais válidos para migrar.");
      return;
    }

    const confirmed = window.confirm(
      `Migrar ${localData.inspirations.length} inspirações, ${localData.tasks.length} tarefas e ${localData.budgetItems.length} itens financeiros para o Supabase? Os dados locais só serão apagados após a importação.`
    );

    if (!confirmed) {
      return;
    }

    await replaceData(localData);
    storageService.clearLocalPlannerData();
    setHasLocalData(false);
    window.alert("Dados locais migrados para o Supabase.");
  }

  return (
    <AppShell>
      <div className="grid gap-7">
        <PageHeader
          eyebrow="Configurações"
          title="Ajustes do casal e do planejamento"
          description="Personalize datas, frase principal, imagem de capa, moeda, visualização de valores e backups."
        />

        <form
          className="grid gap-5 rounded-card border border-white/70 bg-ivory p-4 shadow-sm sm:p-5"
          onSubmit={handleSubmit(onSubmit)}
        >
          <div className="grid gap-4 md:grid-cols-2">
            <label className="grid gap-2 text-sm font-semibold text-ink">
              Nome do casal
              <input
                className={formInputClassName}
                {...register("coupleName")}
              />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-ink">
              Data do relacionamento
              <input
                type="date"
                className={formInputClassName}
                {...register("relationshipDate")}
              />
            </label>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <label className="grid gap-2 text-sm font-semibold text-ink">
              Data prevista do casamento
              <input
                type="date"
                className={formInputClassName}
                {...register("weddingDate")}
              />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-ink">
              Ano do casamento
              <input
                className={formInputClassName}
                {...register("weddingYear")}
              />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-ink">
              Moeda
              <select
                className={formInputClassName}
                {...register("currency")}
              >
                <option value="BRL">Real brasileiro</option>
                <option value="USD">Dólar</option>
                <option value="EUR">Euro</option>
              </select>
            </label>
          </div>

          <label className="grid gap-2 text-sm font-semibold text-ink">
            Frase principal
            <textarea
              rows={3}
              className={formTextareaClassName}
              {...register("mainPhrase")}
            />
          </label>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="grid gap-2 text-sm font-semibold text-ink">
              Foto de capa
              <input
                className={formInputClassName}
                {...register("coverImage")}
              />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-ink">
              Tema visual
              <input
                className={formInputClassName}
                {...register("theme")}
              />
            </label>
          </div>

          <label className={formCheckboxClassName}>
            <input
              type="checkbox"
              className="h-5 w-5 accent-cocoa"
              {...register("showValues")}
            />
            Exibir valores financeiros
          </label>

          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:justify-end sm:gap-3 [&>button]:w-full sm:[&>button]:w-auto">
            <Button
              type="button"
              variant="secondary"
              onClick={() => updateSettings({ showValues: !data.settings.showValues })}
              icon={
                data.settings.showValues ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )
              }
            >
              {data.settings.showValues ? "Ocultar valores" : "Exibir valores"}
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || !isDirty}
              icon={<Save className="h-4 w-4" />}
            >
              Salvar ajustes
            </Button>
          </div>
        </form>

        <section className="grid gap-4 lg:grid-cols-3">
          {hasLocalData ? (
            <article className="rounded-card border border-gold/25 bg-gold/10 p-5 shadow-sm lg:col-span-3">
              <h2 className="font-heading text-3xl font-semibold text-ink">
                Migrar dados locais para a nuvem
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                Encontrei dados antigos no navegador. Você pode enviá-los para o
                Supabase e só apagar a cópia local depois da importação.
              </p>
              <Button
                className="mt-4 w-full sm:w-auto"
                variant="secondary"
                onClick={migrateLocalData}
                icon={<FileUp className="h-4 w-4" />}
              >
                Migrar dados locais para a nuvem
              </Button>
            </article>
          ) : null}

          <article className="rounded-card border border-white/70 bg-ivory p-5 shadow-sm">
            <h2 className="font-heading text-3xl font-semibold text-ink">
              Exportação dos dados
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted">
              Baixe um backup completo com inspirações, tarefas, escolhas,
              orçamento, história e configurações.
            </p>
            <Button
              className="mt-4 w-full"
              variant="secondary"
              onClick={exportBackup}
              icon={<Download className="h-4 w-4" />}
            >
              Exportar JSON
            </Button>
          </article>

          <article className="rounded-card border border-white/70 bg-ivory p-5 shadow-sm">
            <h2 className="font-heading text-3xl font-semibold text-ink">
              Importação de backup
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted">
              Restaure um arquivo JSON exportado anteriormente por este app.
            </p>
            <label className="mt-4 flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-card border border-gold/35 bg-ivory px-4 py-2 text-sm font-semibold text-ink transition hover:bg-gold/10">
              <FileUp className="h-4 w-4" />
              Importar JSON
              <input
                type="file"
                accept="application/json"
                className="sr-only"
                onChange={importBackup}
              />
            </label>
          </article>

          <article className="rounded-card border border-red-100 bg-red-50 p-5 shadow-sm">
            <h2 className="font-heading text-3xl font-semibold text-red-900">
              Limpeza dos dados
            </h2>
            <p className="mt-2 text-sm leading-6 text-red-800">
              Restaure os dados demonstrativos e escolha o perfil novamente.
            </p>
            <div className="mt-4 grid gap-2">
              <Button
                variant="danger"
                onClick={() => {
                  if (window.confirm("Limpar dados e restaurar exemplos?")) {
                    resetData();
                  }
                }}
                icon={<Trash2 className="h-4 w-4" />}
              >
                Restaurar exemplos
              </Button>
              <Button
                variant="ghost"
                onClick={signOut}
                icon={<RefreshCcw className="h-4 w-4" />}
              >
                Trocar perfil
              </Button>
            </div>
          </article>
        </section>

        <section className="rounded-card border border-white/70 bg-ivory p-5 shadow-sm">
          <h2 className="font-heading text-3xl font-semibold text-ink">
            Preparado para Supabase
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            O app usa um serviço de persistência centralizado. Para migrar depois,
            basta trocar as operações de `storage-service.ts` por chamadas ao
            Supabase Auth, Database e Storage.
          </p>
        </section>
      </div>
    </AppShell>
  );
}

