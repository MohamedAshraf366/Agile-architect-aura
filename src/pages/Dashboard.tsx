import { useStore } from "@/store/useStore";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Boxes, Factory, FileText, Package, ArrowRight, RotateCcw, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";
import { useMemo } from "react";
import { useI18n } from "@/i18n";
import { cn } from "@/lib/utils";

const Dashboard = () => {
  const { materials, suppliers, offers, quotations, resetSeed } = useStore();
  const { t, dir } = useI18n();

  const coverage = useMemo(() => {
    const covered = materials.filter((m) =>
      offers.some((o) => o.materialId === m.id),
    ).length;
    return materials.length === 0 ? 0 : Math.round((covered / materials.length) * 100);
  }, [materials, offers]);

  const stats = [
    { label: t("dash.materials"), value: materials.length, icon: Package, to: "/materials" },
    { label: t("dash.suppliers"), value: suppliers.length, icon: Factory, to: "/suppliers" },
    { label: t("dash.offers"), value: offers.length, icon: Boxes, to: "/offers" },
    { label: t("dash.quotations"), value: quotations.length, icon: FileText, to: "/quotations" },
  ];

  const ArrowIcon = dir === "rtl"
    ? <ArrowRight className="h-4 w-4 ms-1.5 ltr-flip" />
    : <ArrowRight className="h-4 w-4 ms-1.5" />;

  return (
    <div className="relative">
      {/* Hero glow */}
      <div className="absolute inset-x-0 top-0 h-96 bg-gradient-hero pointer-events-none" />

      <div className="relative p-6 md:p-10 max-w-7xl mx-auto">
        <PageHeader
          eyebrow={t("dash.hero.eyebrow")}
          title={t("dash.title")}
          description={t("dash.subtitle")}
          actions={
            <>
              <Button variant="outline" size="sm" onClick={() => resetSeed()} className="gap-1.5">
                <RotateCcw className="h-4 w-4" /> {t("dash.reset")}
              </Button>
              <Button asChild size="sm" className="bg-primary text-primary-foreground hover:bg-primary-hover shadow-glow">
                <Link to="/quotations">
                  {t("dash.new")} {ArrowIcon}
                </Link>
              </Button>
            </>
          }
        />

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-10">
          {stats.map(({ label, value, icon: Icon, to }) => (
            <Link key={label} to={to} className="group">
              <Card className="bg-card/60 backdrop-blur border-border/60 hover:border-primary/40 hover:bg-card transition-all h-full overflow-hidden relative">
                <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/0 to-transparent group-hover:via-primary/60 transition-all" />
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground font-mono">
                      {label}
                    </span>
                    <div className="h-8 w-8 rounded-md bg-secondary/60 flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                      <Icon className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                  </div>
                  <div className="text-4xl font-display font-semibold tabular-nums text-foreground">
                    {value}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* Flow + coverage */}
        <div className="grid md:grid-cols-3 gap-4">
          <Card className="md:col-span-2 bg-card/60 backdrop-blur border-border/60">
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-5">
                <div className="h-1 w-8 bg-primary rounded-full" />
                <h2 className="text-base font-display font-semibold">{t("dash.flow.title")}</h2>
              </div>
              <div className="space-y-4">
                <Step n={1} title={t("dash.flow.s1.t")} body={t("dash.flow.s1.b")} />
                <Step n={2} title={t("dash.flow.s2.t")} body={t("dash.flow.s2.b")} />
                <Step n={3} title={t("dash.flow.s3.t")} body={t("dash.flow.s3.b")} />
                <Step n={4} title={t("dash.flow.s4.t")} body={t("dash.flow.s4.b")} />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card/60 backdrop-blur border-border/60 overflow-hidden relative">
            <div className="absolute -top-12 -end-12 h-32 w-32 bg-primary/10 rounded-full blur-2xl" />
            <CardContent className="p-6 relative">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <div className="h-1 w-8 bg-primary rounded-full" />
                  <h2 className="text-base font-display font-semibold">{t("dash.coverage.title")}</h2>
                </div>
                <TrendingUp className="h-4 w-4 text-primary" />
              </div>
              <div className="text-5xl font-display font-semibold tabular-nums mb-2 text-gradient-primary">
                {coverage}%
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {t("dash.coverage.body")}
              </p>
              <div className="mt-5 h-1.5 rounded-full bg-secondary/60 overflow-hidden">
                <div
                  className={cn("h-full bg-gradient-primary transition-all duration-700 rounded-full")}
                  style={{ width: `${coverage}%` }}
                />
              </div>
              <div className="mt-3 flex justify-between text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                <span>0%</span><span>100%</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

const Step = ({ n, title, body }: { n: number; title: string; body: string }) => (
  <div className="flex gap-4">
    <div className="shrink-0 w-8 h-8 rounded-md bg-secondary border border-border text-primary text-xs font-display font-semibold flex items-center justify-center tabular-nums">
      {String(n).padStart(2, "0")}
    </div>
    <div>
      <div className="text-foreground font-medium text-sm mb-0.5">{title}</div>
      <div className="text-xs text-muted-foreground leading-relaxed">{body}</div>
    </div>
  </div>
);

export default Dashboard;
