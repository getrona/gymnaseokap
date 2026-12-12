import type { InferSelectModel } from "drizzle-orm";
import { projectUpdates, projectExpenses } from "@/db/schema";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import { formatMoney } from "@/lib/utils";
import { Calendar } from "lucide-react";

type Update = InferSelectModel<typeof projectUpdates>;
type Expense = InferSelectModel<typeof projectExpenses>;

interface ProjectTransparencyProps {
  updates: Update[];
  expenses: Expense[];
  locale: string;
  translations: any;
}

export default function ProjectTransparency({
  updates,
  expenses,
  locale,
  translations: t,
}: ProjectTransparencyProps) {
  const loc = locale as "fr" | "ht" | "en";

  // Calculate totals by currency
  const totals = expenses.reduce(
    (acc, expense) => {
      if (expense.currency === "HTG") {
        acc.htg += expense.amountMinor;
      } else {
        acc.usd += expense.amountMinor;
      }
      return acc;
    },
    { htg: 0, usd: 0 }
  );

  return (
    <section className="py-16 md:py-24 bg-court border-y border-line">
      <Container>
        <SectionHeading
          eyebrow={t("transparency.eyebrow")}
          title={t("transparency.title")}
          subtitle={t("transparency.subtitle")}
          align="center"
          theme="dark"
        />

        <div className="mt-16 grid lg:grid-cols-2 gap-12">
          {/* Updates Feed */}
          {updates.length > 0 && (
            <div>
              <h3 className="text-2xl font-bold text-chalk mb-6 font-barlow uppercase">
                {t("transparency.updates")}
              </h3>
              <div className="space-y-6">
                {updates.map((update) => (
                  <div
                    key={update.id}
                    className="bg-night rounded-xl p-6 border border-line"
                  >
                    <div className="flex items-center gap-2 text-sm text-chalk/60 mb-3">
                      <Calendar className="w-4 h-4" />
                      <time>
                        {new Intl.DateTimeFormat(
                          locale === "ht" ? "fr" : locale,
                          {
                            timeZone: "America/Port-au-Prince",
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          }
                        ).format(new Date(update.publishedAt))}
                      </time>
                    </div>
                    <h4 className="text-lg font-bold text-chalk mb-2">
                      {update.title[loc] || update.title.fr}
                    </h4>
                    <p className="text-chalk/80">
                      {update.body[loc] || update.body.fr}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Expenses Table */}
          {expenses.length > 0 && (
            <div>
              <h3 className="text-2xl font-bold text-chalk mb-6 font-barlow uppercase">
                {t("transparency.expenses")}
              </h3>
              <div className="bg-night rounded-xl overflow-hidden border border-line">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-court border-b border-line">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-chalk/60 uppercase tracking-wider">
                          {t("transparency.table.date")}
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-chalk/60 uppercase tracking-wider">
                          {t("transparency.table.description")}
                        </th>
                        <th className="px-4 py-3 text-right text-xs font-semibold text-chalk/60 uppercase tracking-wider">
                          {t("transparency.table.amount")}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {expenses.map((expense) => (
                        <tr key={expense.id} className="hover:bg-court/50">
                          <td className="px-4 py-3 text-sm text-chalk/60">
                            {new Intl.DateTimeFormat(
                              locale === "ht" ? "fr" : locale,
                              {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                              }
                            ).format(new Date(expense.spentOn))}
                          </td>
                          <td className="px-4 py-3 text-sm text-chalk">
                            {expense.description[loc] ||
                              expense.description.fr}
                          </td>
                          <td className="px-4 py-3 text-sm text-chalk text-right font-semibold">
                            {formatMoney(
                              expense.amountMinor,
                              expense.currency,
                              locale
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-court border-t-2 border-gold">
                      <tr>
                        <td
                          colSpan={2}
                          className="px-4 py-4 text-sm font-bold text-chalk uppercase"
                        >
                          {t("transparency.table.total")}
                        </td>
                        <td className="px-4 py-4 text-right">
                          <div className="space-y-1">
                            {totals.htg > 0 && (
                              <div className="text-sm font-bold text-gold">
                                {formatMoney(totals.htg, "HTG", locale)}
                              </div>
                            )}
                            {totals.usd > 0 && (
                              <div className="text-sm font-bold text-gold">
                                {formatMoney(totals.usd, "USD", locale)}
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
