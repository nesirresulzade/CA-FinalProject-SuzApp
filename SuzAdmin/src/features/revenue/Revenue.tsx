import { type RevenueData } from "../../api/revenue/revenue";

import {
  ChartNoAxesCombined,
  CircleDollarSign,
  PlaneTakeoff,
  Ticket,
} from "lucide-react";
import { Heading, Stat } from "../../shared/ui/UI";
import { money, percent } from "../../api/flights/flights";

export function Revenue({ report }: { report: RevenueData }) {
  const { avg, rows, total, sold } = report;
  return (
    <>
      <Heading
        title="Gəlir və tələbat"
        subtitle="Bilet satışından daxilolmalar və istiqamətlər üzrə sərnişin tələbatı."
      />
      <div className="stats three">
        <Stat
          label="Ümumi gəlir"
          icon={ChartNoAxesCombined}
          value={money(total)}
          caption="Geri ödənişlər çıxılıb"
        />
        <Stat
          label="Satılmış oturacaq"
          icon={Ticket}
          value={sold}
          caption="Bütün istiqamətlər üzrə"
        />
        <Stat
          label="Orta bilet qiyməti"
          icon={CircleDollarSign}
          value={money(avg)}
          caption="Bir sərnişinə düşən gəlir"
        />
      </div>
      <div className="charts reports">
        <section className="card">
          <h2>İstiqamətlər üzrə tələbat</h2>
          <p>Satılmış oturacaqların sayı</p>
          {rows.map((r) => (
            <div className="demand" key={r.name}>
              <div>
                <b>{r.name}</b>
                <strong>{r.count}</strong>
              </div>
              <div className="track">
                <div style={{ width: (r.count / rows[0].count) * 100 + "%" }} />
              </div>
            </div>
          ))}
          {!rows.length ? (
            <p>Satış yoxdur.</p>
          ) : (
            <div className="top-route">
              <PlaneTakeoff size={18} /> Ən çox tələbat · {rows[0].name} ·{" "}
              {percent((100 * rows[0].count) / sold)}
            </div>
          )}
        </section>
        <section className="card distribution">
          <h2>Gəlirin bölgüsü</h2>
          <p>Təyinat şəhəri üzrə satış məbləği</p>
          <div className="shares" aria-hidden="true">
            {rows.map((r) => (
              <span key={r.name} style={{ flex: r.amount }} />
            ))}
          </div>
          {rows.map((r) => (
            <div key={r.name} className="line">
              <span className="key">{r.name}</span>
              <b>{money(r.amount)}</b>
            </div>
          ))}
          <div className="line total">
            Yekun <strong>{money(total)}</strong>
          </div>
        </section>
      </div>
    </>
  );
}
