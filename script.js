const $ = (id) => document.getElementById(id);

const fields = [
  "language",
  "currency",
  "start",
  "end",
  "revenue",
  "order",
  "lead-rate",
  "prospect-rate",
];

const translations = {
  en: {
    language: "Language",
    usd: "$ US Dollar",
    eur: "€ Euro",
    gbp: "£ British Pound",
    currency: "Currency",
    start: "Campaign Start",
    end: "Campaign End",
    revenue: "Total Revenue",
    order: "Avg. Order Value",
    prospects: "Prospects",
    leads: "Leads",
    customers: "Customers",
    leadRate: "Lead Response Rate",
    prospectRate: "Prospect Response Rate",
    month: "Month",
    months: "Months",
    people: "people",
    invalid:
      "Enter valid dates, a positive order value, and response rates above zero.",
  },
  bg: {
    language: "Език",
    usd: "$ Американски долар",
    eur: "€ Евро",
    gbp: "£ Британска лира",
    currency: "Валута",
    start: "Начало на кампанията",
    end: "Край на кампанията",
    revenue: "Общ приход",
    order: "Средна стойност на поръчка",
    prospects: "Контакти",
    leads: "Потенциални клиенти",
    customers: "Клиенти",
    leadRate: "Процент на отговорите от потенциални клиенти",
    prospectRate: "Процент на отговорите от контакти",
    month: "Месец",
    months: "Месеци",
    people: "души",
    invalid:
      "Въведете валидни дати, положителна стойност на поръчката и проценти над нула.",
  },
  de: {
    language: "Sprache",
    usd: "$ US Dollar",
    eur: "€ Euro",
    gbp: "£ Britisches Pfund",
    currency: "Währung",
    start: "Kampagnenstart",
    end: "Kampagnenende",
    revenue: "Gesamtumsatz",
    order: "Durchschnittlicher Bestellwert",
    prospects: "Kontakte",
    leads: "Interessenten",
    customers: "Kunden",
    leadRate: "Antwortrate der Interessenten",
    prospectRate: "Antwortrate der Kontakte",
    month: "Monat",
    months: "Monate",
    people: "Personen",
    invalid: "Geben Sie gültige Daten, einen positiven Bestellwert und Antwortraten über null ein.",
  },
  fr: {
    language: "Langue",
    usd: "$ Dollar américain",
    eur: "€ Euro",
    gbp: "£ Livre sterling",
    currency: "Devise",
    start: "Début de la campagne",
    end: "Fin de la campagne",
    revenue: "Chiffre d’affaires total",
    order: "Valeur moyenne de commande",
    prospects: "Contacts",
    leads: "Prospects",
    customers: "Clients",
    leadRate: "Taux de réponse des prospects",
    prospectRate: "Taux de réponse des contacts",
    month: "Mois",
    months: "Mois",
    people: "personnes",
    invalid: "Saisissez des dates valides, une valeur de commande positive et des taux de réponse supérieurs à zéro.",
  },
};

function formatDate(value, language) {
  if (!value) return "DD-MMM-YYYY";

  const [year, month, day] = value.split("-");
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  const bulgarianMonths = [
    "яну", "фев", "мар", "апр", "май", "юни",
    "юли", "авг", "сеп", "окт", "ное", "дек",
  ];
  const monthName = language === "bg"
    ? bulgarianMonths[date.getMonth()]
    : new Intl.DateTimeFormat(language, { month: "short" })
        .format(date)
        .replace(/\.$/, "");

  return `${day}-${monthName}-${year}`;
}

function update() {
  const t = translations[$("language").value];
  document.documentElement.lang = $("language").value;

  for (const id of ["start", "end"]) {
    $(id + "-display").textContent = formatDate($(id).value, $("language").value);
  }

  document
    .querySelectorAll("[data-i18n]")
    .forEach((el) => (el.textContent = t[el.dataset.i18n]));

  document
    .querySelectorAll(".currency-symbol")
    .forEach(
      (el) =>
        (el.textContent = { USD: "$", EUR: "€", GBP: "£" }[
          $("currency").value
        ]),
    );

  const lead = Number($("lead-rate").value),
    prospect = Number($("prospect-rate").value);

  for (const [id, value] of [
    ["lead", lead],
    ["prospect", prospect],
  ]) {
    $(id + "-output").textContent = value.toFixed(2) + "%";
    $(id + "-rate").style.setProperty("--value", value + "%");
  }

  const start = new Date($("start").value + "T00:00:00"),
    end = new Date($("end").value + "T00:00:00");
  const revenue = Number($("revenue").value),
    order = Number($("order").value);

  const valid =
    !isNaN(start) &&
    !isNaN(end) &&
    end >= start &&
    $("revenue").value !== "" &&
    revenue >= 0 &&
    order > 0 &&
    lead > 0 &&
    prospect > 0;

  $("error").hidden = valid;
  $("error").textContent = valid ? "" : t.invalid;

  const customers = valid ? Math.ceil(revenue / order) : 0,
    leads = valid ? Math.ceil(customers / (lead / 100)) : 0,
    prospects = valid ? Math.ceil(leads / (prospect / 100)) : 0;

  for (const [id, value] of [
    ["customers", customers],
    ["leads", leads],
    ["prospects", prospects],
  ])
    $(id + "-value").textContent = valid
      ? value.toLocaleString($("language").value)
      : "—";

  const customerPercent = (lead * prospect) / 100;
  $("leads-percent").textContent = prospect + "%";
  $("customers-percent").textContent = Number(customerPercent.toFixed(2)) + "%";
  $("leads-progress").style.width = prospect + "%";
  $("customers-progress").style.width = customerPercent + "%";
  $("prospects-progress").style.width = valid ? "100%" : "0%";

  const months = valid
    ? Math.max(
        1,
        Math.min(
          120,
          (end.getFullYear() - start.getFullYear()) * 12 +
            end.getMonth() -
            start.getMonth() +
            (end.getDate() >= start.getDate() ? 1 : 0),
        ),
      )
    : 0;

  const chart = $("chart");
  chart.innerHTML = "";
  if (!valid) return;

  const axis = document.createElement("span");
  axis.className = "axis-title";
  axis.textContent = t.months;
  chart.append(axis);

  // Choose rounded tick intervals while keeping the final bar at the chart edge.
  const roughStep = Math.max(1, prospects / 6);
  const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  const normalizedStep = roughStep / magnitude;
  const niceStep =
    (normalizedStep < 2 ? 1 : normalizedStep < 5 ? 2 : 5) *
    magnitude;
  const chartMaximum = Math.max(1, prospects);

  const plot = document.createElement("div");
  plot.className = "plot";
  plot.style.setProperty("--grid-spacing", `${(niceStep / chartMaximum) * 100}%`);

  if (months > 8) {
    plot.style.height = months * 55 + "px";
    chart.style.height = months * 55 + 30 + "px";
  } else chart.style.height = "";

  for (let i = 1; i <= months; i++) {
    const row = document.createElement("div");
    row.className = "chart-row";
    row.tabIndex = 0;

    const values = [
      Math.round((prospects * i) / months),
      Math.round((leads * i) / months),
      Math.round((customers * i) / months),
    ];

    row.setAttribute(
      "aria-label",
      `${t.month} ${i}: ${t.prospects} ${values[0]}, ${t.leads} ${values[1]}, ${t.customers} ${values[2]}`,
    );

    row.innerHTML = `<span class="month-label">${i}</span><div class="bars"><span class="bar" style="width:${(values[0] / chartMaximum) * 100}%"></span><span class="bar lead-bar" style="width:${(values[1] / chartMaximum) * 100}%"></span><span class="bar customer-bar" style="width:${(values[2] / chartMaximum) * 100}%"></span></div><div class="tooltip">${t.month} #${i}<br>${t.prospects}: ${values[0]}<br>${t.leads}: ${values[1]}<br>${t.customers}: ${values[2]}</div>`;
    plot.append(row);
  }

  chart.append(plot);

  const ticks = document.createElement("div");
  ticks.className = "ticks";

  for (let i = 0; i * niceStep <= chartMaximum; i++) {
    const tick = document.createElement("span");
    const label = document.createElement("span");
    const value = niceStep * i;

    tick.className = "tick";
    tick.style.left = `${(value / chartMaximum) * 100}%`;
    label.className = "tick-label";
    label.textContent = new Intl.NumberFormat($("language").value, {
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(value) + " " + t.people;
    label.title = value.toLocaleString($("language").value) + " " + t.people;
    tick.append(label);
    ticks.append(tick);
  }

  chart.append(ticks);

  // Keep labels within the plot and skip labels that would overlap.
  const axisWidth = ticks.clientWidth;
  let previousRight = -Infinity;
  for (const tick of ticks.children) {
    const label = tick.firstElementChild;
    const labelWidth = label.offsetWidth;
    const position = tick.offsetLeft;
    const left = Math.max(0, Math.min(position - labelWidth / 2, axisWidth - labelWidth));
    label.style.left = `${left - position}px`;
    if (left < previousRight + 6) {
      label.style.visibility = "hidden";
    } else {
      previousRight = left + labelWidth;
    }
  }
}

fields.forEach((id) => $(id).addEventListener("input", update));
window.addEventListener("resize", update);
update();
