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
    people: "people",
    invalid:
      "Enter valid dates, a positive order value, and response rates above zero.",
  },
  bg: {
    currency: "Валута",
    start: "Начало на кампанията",
    end: "Край на кампанията",
    revenue: "Общ приход",
    order: "Средна стойност на поръчка",
    prospects: "Потенциални клиенти",
    leads: "Лийдове",
    customers: "Клиенти",
    leadRate: "Процент на реализация на лийдове",
    prospectRate: "Процент на отговор",
    month: "Месец",
    people: "души",
    invalid:
      "Въведете валидни дати, положителна стойност на поръчката и проценти над нула.",
  },
};

function update() {
  const t = translations[$("language").value];
  document.documentElement.lang = $("language").value;

  document
    .querySelectorAll("[data-i18n]")
    .forEach((el) => (el.textContent = t[el.dataset.i18n]));

  document
    .querySelectorAll(".currency-symbol")
    .forEach(
      (el) =>
        (el.textContent = { USD: "$", EUR: "€", GBP: "£", BGN: "лв" }[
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
  axis.textContent = t.month;
  chart.append(axis);

  const plot = document.createElement("div");
  plot.className = "plot";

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

    row.innerHTML = `<span class="month-label">${i}</span><div class="bars"><span class="bar" style="width:${(i / months) * 100}%"></span><span class="bar lead-bar" style="width:${prospects ? (values[1] / prospects) * 100 : 0}%"></span><span class="bar customer-bar" style="width:${prospects ? (values[2] / prospects) * 100 : 0}%"></span></div><div class="tooltip">${t.month} #${i}<br>${t.prospects}: ${values[0]}<br>${t.leads}: ${values[1]}<br>${t.customers}: ${values[2]}</div>`;
    plot.append(row);
  }

  chart.append(plot);

  const ticks = document.createElement("div");
  ticks.className = "ticks";

  for (let i = 0; i <= 6; i++) {
    const tick = document.createElement("span");
    tick.textContent = Math.round((prospects * i) / 6) + " " + t.people;
    ticks.append(tick);
  }

  chart.append(ticks);
}

fields.forEach((id) => $(id).addEventListener("input", update));
update();
