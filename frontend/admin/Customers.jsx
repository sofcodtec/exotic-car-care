import Live from "./Live";
import React from "react";
import { Sidebar, MobileMenu } from "./Navigation";
export default function Customers({ route, dark, toggleTheme }) {
  let activeSegment = "all";
  function setSegment(seg, btn) {
    activeSegment = seg;
    document.querySelectorAll(".seg-chip").forEach((el) => {
      el.classList.remove(
        "bg-light-primary",
        "dark:bg-dark-primary",
        "text-light-on-primary",
        "dark:text-dark-on-primary",
      );
      el.classList.add(
        "border",
        "border-light-outline-variant",
        "dark:border-dark-outline-variant",
        "bg-light-surface-container-lowest",
        "dark:bg-dark-surface-container",
        "text-light-on-surface-variant",
        "dark:text-dark-on-surface-variant",
      );
    });
    btn.classList.remove(
      "border",
      "border-light-outline-variant",
      "dark:border-dark-outline-variant",
      "bg-light-surface-container-lowest",
      "dark:bg-dark-surface-container",
      "text-light-on-surface-variant",
      "dark:text-dark-on-surface-variant",
    );
    btn.classList.add(
      "bg-light-primary",
      "dark:bg-dark-primary",
      "text-light-on-primary",
      "dark:text-dark-on-primary",
    );
    filterCustomers();
  }

  function filterCustomers() {
    const q = (document.getElementById("customer-search-input").value || "").toLowerCase();
    document.querySelectorAll(".customer-row").forEach((row) => {
      const segMatch = activeSegment === "all" || row.dataset.segment === activeSegment;
      const qMatch = !q || row.dataset.search.includes(q);
      if (segMatch && qMatch) {
        row.removeAttribute("hidden");
      } else {
        row.setAttribute("hidden", "");
      }
    });
  }

  const profiles = {
    elena: {
      initials: "ER",
      name: "Elena Rostova",
      tier: "VIP Account · Member since 2023",
      phone: "(415) 891-4420",
      email: "elena.rostova@mail.com",
      address: "240 Marina Blvd, Apt 4B · Pickup Eligible",
      count: "2",
      v1: "2022 BMW M340i",
      p1: "CA 8492-KL · 28,410 mi",
      s1: "In Studio A",
      h1: "PPF Front + Ceramic",
      d1: "Dec 15, 2026 · BK-9041",
      a1: "$2,450",
    },
    marcus: {
      initials: "MV",
      name: "Marcus Vance",
      tier: "Repeat Account · Member since 2024",
      phone: "(415) 602-3198",
      email: "m.vance@outlook.com",
      address: "812 Divisadero St · Home Service",
      count: "1",
      v1: "2021 Audi Q7",
      p1: "CA 5120-TR · 39,800 mi",
      s1: "Home Van 01",
      h1: "AGM Battery & OBD Scan",
      d1: "Dec 15, 2026 · BK-9040",
      a1: "$680",
    },
    sofia: {
      initials: "SC",
      name: "Sofia Chen",
      tier: "VIP Account · Member since 2022",
      phone: "(650) 341-9904",
      email: "sofia.chen@studio.io",
      address: "110 Pacific Ave · Pickup Eligible",
      count: "2",
      v1: "2024 Porsche 911 Carrera",
      p1: "CA 911-SFC · 4,120 mi",
      s1: "Ready",
      h1: "9H Ceramic Coating",
      d1: "Dec 15, 2026 · BK-9039",
      a1: "$1,690",
    },
    david: {
      initials: "DO",
      name: "David Okafor",
      tier: "Repeat Account · Member since 2024",
      phone: "(415) 774-2019",
      email: "d.okafor@gmail.com",
      address: "490 Valencia St · In-Workshop",
      count: "1",
      v1: "2020 BMW X5",
      p1: "TX 419-BWP · 52,190 mi",
      s1: "In Bay 02",
      h1: "Brake Pads & Rotors",
      d1: "Dec 15, 2026 · BK-9038",
      a1: "$1,120",
    },
    priya: {
      initials: "PN",
      name: "Priya Nair",
      tier: "New Account · Joined Dec 2026",
      phone: "(510) 488-1203",
      email: "priya.nair@icloud.com",
      address: "65 Embarcadero · In-Workshop",
      count: "1",
      v1: "2019 Mercedes C300",
      p1: "CA 772-RMN · 47,600 mi",
      s1: "In Bay 04",
      h1: "AC Compressor & Recharge",
      d1: "Dec 15, 2026 · BK-9037",
      a1: "$940",
    },
    liam: {
      initials: "LG",
      name: "Liam Gallagher",
      tier: "Repeat Account · Member since 2023",
      phone: "(415) 913-7745",
      email: "liam.g@proton.me",
      address: "188 Folsom St · Pickup Eligible",
      count: "1",
      v1: "2022 Tesla Model 3",
      p1: "CA 9EV-402 · 31,400 mi",
      s1: "Scheduled 1 PM",
      h1: "Tyre Swap & Alignment",
      d1: "Dec 15, 2026 · BK-9044",
      a1: "$1,540",
    },
  };

  function selectCustomer(id, rowEl) {
    document.querySelectorAll(".customer-row").forEach((r) => {
      r.classList.remove("bg-light-surface-container-low", "dark:bg-dark-surface-container-high");
    });
    rowEl.classList.add("bg-light-surface-container-low", "dark:bg-dark-surface-container-high");
    const p = profiles[id];
    if (!p) return;
    document.getElementById("prof-initials").textContent = p.initials;
    document.getElementById("prof-name").textContent = p.name;
    document.getElementById("prof-tier").textContent = p.tier;
    document.getElementById("prof-phone").textContent = p.phone;
    document.getElementById("prof-email").textContent = p.email;
    document.getElementById("prof-address").textContent = p.address;
    document.getElementById("prof-veh-count").textContent = p.count;
    document.getElementById("prof-vehicles").innerHTML = `
        <div class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high p-gutter-sm flex items-center justify-between">
          <div>
            <p class="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">${p.v1}</p>
            <p class="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">${p.p1}</p>
          </div>
          <span class="font-label text-label-sm text-light-info dark:text-dark-info">${p.s1}</span>
        </div>
      `;
    document.getElementById("prof-history").innerHTML = `
        <div class="py-gutter-xs flex items-center justify-between gap-gutter-sm">
          <div>
            <p class="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">${p.h1}</p>
            <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">${p.d1}</p>
          </div>
          <span class="font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums">${p.a1}</span>
        </div>
      `;
  }

  return (
    <>
      <div className={"min-h-screen flex w-full"}>
        <Sidebar route={route} />

        <div className={"flex-1 flex flex-col min-w-0"}>
          <header
            className={
              "sticky top-0 z-20 h-16 bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant px-gutter-lg lg:px-page-margin flex items-center justify-between gap-gutter-md"
            }
          >
            <div className={"flex items-center gap-gutter-md flex-1 min-w-0"}>
              <button
                type={"button"}
                onClick={(event) => document.getElementById("mobile-nav-drawer").showModal()}
                aria-label={"Open navigation menu"}
                className={
                  "lg:hidden inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface"
                }
              >
                <span className={"material-symbols-outlined text-[20px]"}>{"menu"}</span>
              </button>

              <label className={"relative flex items-center w-full max-w-md"}>
                <span
                  className={
                    "material-symbols-outlined text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 pointer-events-none"
                  }
                  aria-hidden={"true"}
                >
                  {"search"}
                </span>
                <input
                  type={"search"}
                  placeholder={"Search jobs, plates, customers, or parts..."}
                  className={
                    "w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container pl-9 pr-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:bg-light-surface-container-lowest dark:focus:bg-dark-surface-container-lowest focus:border-light-primary dark:focus:border-dark-primary focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus:outline-none"
                  }
                />
              </label>
            </div>

            <div className={"flex items-center gap-gutter-sm shrink-0"}>
              <button
                id={"theme-toggle-btn"}
                type={"button"}
                onClick={(event) => toggleTheme()}
                aria-label={"Toggle light and dark theme"}
                className={
                  "inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change"
                }
              >
                <span id={"theme-icon"} className={"material-symbols-outlined text-[20px]"}>
                  {dark ? "light_mode" : "dark_mode"}
                </span>
              </button>
              <div className={"relative"}>
                <button
                  type={"button"}
                  onClick={(event) =>
                    document.getElementById("notifications-popover").toggleAttribute("hidden")
                  }
                  aria-label={"Notifications"}
                  className={
                    "relative inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change"
                  }
                >
                  <span className={"material-symbols-outlined text-[20px]"}>{"notifications"}</span>
                  <span
                    role={"status"}
                    aria-label={"Unread notifications"}
                    className={
                      "absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-light-primary dark:bg-dark-primary"
                    }
                  />
                </button>
                <div
                  id={"notifications-popover"}
                  hidden={true}
                  className={
                    "absolute right-0 mt-2 w-80 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container shadow-lg p-gutter-md z-30 flex flex-col gap-gutter-sm"
                  }
                >
                  <div
                    className={
                      "flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline-variant pb-gutter-sm"
                    }
                  >
                    <span
                      className={
                        "font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface"
                      }
                    >
                      {"Notifications"}
                    </span>
                    <span className={"font-label text-label-sm text-light-primary dark:text-dark-primary"}>
                      {"3 unread"}
                    </span>
                  </div>
                  <div className={"flex flex-col gap-gutter-sm"}>
                    <div className={"text-body-sm"}>
                      <p
                        className={"font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"}
                      >
                        {"Estimate Approved · AF-4088"}
                      </p>
                      <p className={"text-light-on-surface-variant dark:text-dark-on-surface-variant"}>
                        {"Marcus Vance approved $1,420 brake & rotor job."}
                      </p>
                    </div>
                    <div className={"text-body-sm"}>
                      <p
                        className={"font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"}
                      >
                        {"VIP Account Updated · Sofia Chen"}
                      </p>
                      <p className={"text-light-on-surface-variant dark:text-dark-on-surface-variant"}>
                        {"Added 2024 Porsche 911 Carrera to garage."}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div
                className={
                  "flex items-center gap-gutter-sm pl-gutter-sm border-l border-light-outline-variant dark:border-dark-outline-variant"
                }
              >
                <div
                  className={
                    "w-9 h-9 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container flex items-center justify-center font-headline text-label-lg shrink-0"
                  }
                >
                  {" AR "}
                </div>
                <div className={"hidden sm:flex flex-col"}>
                  <span
                    className={
                      "font-label text-label-lg text-light-on-surface dark:text-dark-on-surface leading-tight"
                    }
                  >
                    {"Alex Rivera"}
                  </span>
                  <span
                    className={
                      "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-tight"
                    }
                  >
                    {"Workshop Manager"}
                  </span>
                </div>
              </div>
            </div>
          </header>

          <main
            className={
              "flex-1 p-gutter-lg lg:p-page-margin flex flex-col gap-gutter-lg max-w-[1600px] w-full mx-auto"
            }
          ><Live route={route}>
            <section className={"flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md"}>
              <div className={"flex flex-col gap-gutter-xs"}>
                <nav
                  aria-label={"Breadcrumb"}
                  className={
                    "flex items-center gap-gutter-xs font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  }
                >
                  <span>{"Exotic Car Care"}</span>
                  <span className={"material-symbols-outlined text-[14px]"} aria-hidden={"true"}>
                    {"chevron_right"}
                  </span>
                  <span>{"Garage & Fleet"}</span>
                  <span className={"material-symbols-outlined text-[14px]"} aria-hidden={"true"}>
                    {"chevron_right"}
                  </span>
                  <span className={"text-light-on-surface dark:text-dark-on-surface font-medium"}>
                    {"Customers"}
                  </span>
                </nav>
                <div className={"flex flex-wrap items-baseline gap-gutter-md"}>
                  <h1
                    className={
                      "font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface"
                    }
                  >
                    {"Customer Directory & Profiles"}
                  </h1>
                  <span
                    className={
                      "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }
                  >
                    {"482 active accounts · 614 registered vehicles"}
                  </span>
                </div>
              </div>
              <div className={"flex flex-wrap items-center gap-gutter-sm"}>
                <button
                  type={"button"}
                  className={
                    "inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change"
                  }
                >
                  <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
                    {"download"}
                  </span>
                  <span className={"font-label text-label-lg"}>{"Export Directory"}</span>
                </button>
                <button
                  type={"button"}
                  onClick={(event) => document.getElementById("add-customer-modal").showModal()}
                  className={
                    "inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90 transition-colors duration-state-change"
                  }
                >
                  <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
                    {"person_add"}
                  </span>
                  <span className={"font-label text-label-lg"}>{"Add Customer"}</span>
                </button>
              </div>
            </section>

            <section
              aria-label={"Customer summary metrics"}
              className={"grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md items-stretch"}
            >
              <article
                className={
                  "h-full rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-gutter-lg flex flex-col justify-between gap-gutter-sm"
                }
              >
                <header className={"flex items-center justify-between gap-gutter-xs"}>
                  <h2
                    className={
                      "font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }
                  >
                    {"Total Customers"}
                  </h2>
                  <span
                    className={
                      "material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary"
                    }
                    aria-hidden={"true"}
                  >
                    {"group"}
                  </span>
                </header>
                <div className={"flex items-baseline justify-between gap-gutter-sm"}>
                  <span
                    className={
                      "font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums"
                    }
                  >
                    {"482"}
                  </span>
                  <span
                    className={
                      "font-body text-body-sm text-light-success dark:text-dark-success tabular-nums"
                    }
                  >
                    {"+19 this month"}
                  </span>
                </div>
              </article>
              <article
                className={
                  "h-full rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-gutter-lg flex flex-col justify-between gap-gutter-sm"
                }
              >
                <header className={"flex items-center justify-between gap-gutter-xs"}>
                  <h2
                    className={
                      "font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }
                  >
                    {"VIP & Repeat Clients"}
                  </h2>
                  <span
                    className={
                      "material-symbols-outlined text-[18px] text-light-secondary dark:text-dark-secondary"
                    }
                    aria-hidden={"true"}
                  >
                    {"workspace_premium"}
                  </span>
                </header>
                <div className={"flex items-baseline justify-between gap-gutter-sm"}>
                  <span
                    className={
                      "font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums"
                    }
                  >
                    {"146"}
                  </span>
                  <span
                    className={
                      "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }
                  >
                    {"3+ visits per year"}
                  </span>
                </div>
              </article>
              <article
                className={
                  "h-full rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-gutter-lg flex flex-col justify-between gap-gutter-sm"
                }
              >
                <header className={"flex items-center justify-between gap-gutter-xs"}>
                  <h2
                    className={
                      "font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }
                  >
                    {"Registered Vehicles"}
                  </h2>
                  <span
                    className={
                      "material-symbols-outlined text-[18px] text-light-tertiary dark:text-dark-tertiary"
                    }
                    aria-hidden={"true"}
                  >
                    {"directions_car"}
                  </span>
                </header>
                <div className={"flex items-baseline justify-between gap-gutter-sm"}>
                  <span
                    className={
                      "font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums"
                    }
                  >
                    {"614"}
                  </span>
                  <span
                    className={
                      "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums"
                    }
                  >
                    {"1.27 avg per owner"}
                  </span>
                </div>
              </article>
              <article
                className={
                  "h-full rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-gutter-lg flex flex-col justify-between gap-gutter-sm"
                }
              >
                <header className={"flex items-center justify-between gap-gutter-xs"}>
                  <h2
                    className={
                      "font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }
                  >
                    {"Avg Lifetime Spend"}
                  </h2>
                  <span
                    className={
                      "material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary"
                    }
                    aria-hidden={"true"}
                  >
                    {"payments"}
                  </span>
                </header>
                <div className={"flex items-baseline justify-between gap-gutter-sm"}>
                  <span
                    className={
                      "font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums"
                    }
                  >
                    {"$2,840"}
                  </span>
                  <span
                    className={
                      "font-body text-body-sm text-light-success dark:text-dark-success tabular-nums"
                    }
                  >
                    {"+9.2% YoY"}
                  </span>
                </div>
              </article>
            </section>

            <section
              className={
                "rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-gutter-md flex flex-col lg:flex-row lg:items-center lg:justify-between gap-gutter-md"
              }
            >
              <div className={"flex flex-wrap items-center gap-gutter-sm flex-1"}>
                <label className={"relative flex items-center w-full sm:w-80"}>
                  <span
                    className={
                      "material-symbols-outlined text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 pointer-events-none"
                    }
                    aria-hidden={"true"}
                  >
                    {"search"}
                  </span>
                  <input
                    id={"customer-search-input"}
                    type={"search"}
                    onInput={(event) => filterCustomers()}
                    placeholder={"Filter by name, phone, or plate..."}
                    className={
                      "w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high pl-9 pr-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:border-light-primary dark:focus:border-dark-primary focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus:outline-none"
                    }
                  />
                </label>
                <div
                  className={"flex flex-wrap items-center gap-gutter-xs"}
                  role={"group"}
                  aria-label={"Customer segments"}
                >
                  <button
                    type={"button"}
                    onClick={(event) => setSegment("all", event.currentTarget)}
                    className={
                      "seg-chip px-gutter-md py-gutter-xs rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm"
                    }
                  >
                    <span>{"All (482)"}</span>
                  </button>
                  <button
                    type={"button"}
                    onClick={(event) => setSegment("vip", event.currentTarget)}
                    className={
                      "seg-chip px-gutter-md py-gutter-xs rounded-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-sm"
                    }
                  >
                    <span>{"VIP (48)"}</span>
                  </button>
                  <button
                    type={"button"}
                    onClick={(event) => setSegment("repeat", event.currentTarget)}
                    className={
                      "seg-chip px-gutter-md py-gutter-xs rounded-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-sm"
                    }
                  >
                    <span>{"Repeat (146)"}</span>
                  </button>
                  <button
                    type={"button"}
                    onClick={(event) => setSegment("new", event.currentTarget)}
                    className={
                      "seg-chip px-gutter-md py-gutter-xs rounded-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-sm"
                    }
                  >
                    <span>{"New (24)"}</span>
                  </button>
                </div>
              </div>
            </section>

            <section className={"grid grid-cols-1 xl:grid-cols-12 gap-gutter-md items-start"}>
              <article
                className={
                  "xl:col-span-8 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container overflow-hidden"
                }
              >
                <div className={"w-full overflow-x-auto"}>
                  <table className={"w-full text-left border-collapse"}>
                    <thead
                      className={
                        "bg-light-surface-container-low dark:bg-dark-surface-container-high border-b border-light-outline-variant dark:border-dark-outline-variant"
                      }
                    >
                      <tr>
                        <th
                          scope={"col"}
                          className={
                            "px-gutter-lg py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                          }
                        >
                          <span>{"Customer"}</span>
                        </th>
                        <th
                          scope={"col"}
                          className={
                            "px-gutter-lg py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                          }
                        >
                          <span>{"Contact"}</span>
                        </th>
                        <th
                          scope={"col"}
                          className={
                            "px-gutter-lg py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                          }
                        >
                          <span>{"Vehicles"}</span>
                        </th>
                        <th
                          scope={"col"}
                          className={
                            "px-gutter-lg py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                          }
                        >
                          <span>{"Last Visit"}</span>
                        </th>
                        <th
                          scope={"col"}
                          className={
                            "px-gutter-lg py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase text-right"
                          }
                        >
                          <span>{"Lifetime"}</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody
                      className={"divide-y divide-light-outline-variant dark:divide-dark-outline-variant"}
                    >
                      <tr
                        onClick={(event) => selectCustomer("elena", event.currentTarget)}
                        className={
                          "customer-row cursor-pointer bg-light-surface-container-low dark:bg-dark-surface-container-high transition-colors duration-state-change"
                        }
                        data-segment={"vip"}
                        data-search={"elena rostova 2022 bmw m340i ca 8492-kl"}
                      >
                        <td className={"px-gutter-lg py-gutter-sm min-w-[180px]"}>
                          <div className={"flex items-center gap-gutter-sm"}>
                            <div
                              className={
                                "w-8 h-8 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container flex items-center justify-center font-headline text-label-sm shrink-0"
                              }
                            >
                              {"ER"}
                            </div>
                            <div>
                              <div
                                className={
                                  "font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                                }
                              >
                                {"Elena Rostova"}
                              </div>
                              <span
                                role={"status"}
                                className={
                                  "inline-flex items-center px-1.5 py-0.5 rounded-sm bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container font-label text-label-sm"
                                }
                              >
                                {"VIP · 7 visits"}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className={"px-gutter-lg py-gutter-sm"}>
                          <div
                            className={
                              "font-body text-body-sm text-light-on-surface dark:text-dark-on-surface tabular-nums"
                            }
                          >
                            {"(415) 891-4420"}
                          </div>
                          <div
                            className={
                              "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                            }
                          >
                            {"elena.rostova@mail.com"}
                          </div>
                        </td>
                        <td className={"px-gutter-lg py-gutter-sm"}>
                          <div
                            className={
                              "font-body text-body-sm text-light-on-surface dark:text-dark-on-surface"
                            }
                          >
                            {"2022 BMW M340i"}
                          </div>
                          <span
                            className={
                              "font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                            }
                          >
                            {"CA 8492-KL · +1 more"}
                          </span>
                        </td>
                        <td
                          className={
                            "px-gutter-lg py-gutter-sm font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap"
                          }
                        >
                          {"Dec 15, 2026"}
                        </td>
                        <td
                          className={
                            "px-gutter-lg py-gutter-sm font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface text-right tabular-nums whitespace-nowrap"
                          }
                        >
                          {"$6,840"}
                        </td>
                      </tr>
                      <tr
                        onClick={(event) => selectCustomer("marcus", event.currentTarget)}
                        className={
                          "customer-row cursor-pointer hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change"
                        }
                        data-segment={"repeat"}
                        data-search={"marcus vance 2021 audi q7"}
                      >
                        <td className={"px-gutter-lg py-gutter-sm min-w-[180px]"}>
                          <div className={"flex items-center gap-gutter-sm"}>
                            <div
                              className={
                                "w-8 h-8 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container flex items-center justify-center font-headline text-label-sm shrink-0"
                              }
                            >
                              {"MV"}
                            </div>
                            <div>
                              <div
                                className={
                                  "font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                                }
                              >
                                {"Marcus Vance"}
                              </div>
                              <span
                                className={
                                  "inline-flex items-center px-1.5 py-0.5 rounded-sm bg-light-info-container dark:bg-dark-info-container text-light-on-info-container dark:text-dark-on-info-container font-label text-label-sm"
                                }
                              >
                                {"Repeat · 4 visits"}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className={"px-gutter-lg py-gutter-sm"}>
                          <div
                            className={
                              "font-body text-body-sm text-light-on-surface dark:text-dark-on-surface tabular-nums"
                            }
                          >
                            {"(415) 602-3198"}
                          </div>
                          <div
                            className={
                              "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                            }
                          >
                            {"m.vance@outlook.com"}
                          </div>
                        </td>
                        <td className={"px-gutter-lg py-gutter-sm"}>
                          <div
                            className={
                              "font-body text-body-sm text-light-on-surface dark:text-dark-on-surface"
                            }
                          >
                            {"2021 Audi Q7"}
                          </div>
                          <span
                            className={
                              "font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                            }
                          >
                            {"CA 5120-TR"}
                          </span>
                        </td>
                        <td
                          className={
                            "px-gutter-lg py-gutter-sm font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap"
                          }
                        >
                          {"Dec 15, 2026"}
                        </td>
                        <td
                          className={
                            "px-gutter-lg py-gutter-sm font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface text-right tabular-nums whitespace-nowrap"
                          }
                        >
                          {"$3,410"}
                        </td>
                      </tr>
                      <tr
                        onClick={(event) => selectCustomer("sofia", event.currentTarget)}
                        className={
                          "customer-row cursor-pointer hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change"
                        }
                        data-segment={"vip"}
                        data-search={"sofia chen 2024 porsche 911 carrera"}
                      >
                        <td className={"px-gutter-lg py-gutter-sm min-w-[180px]"}>
                          <div className={"flex items-center gap-gutter-sm"}>
                            <div
                              className={
                                "w-8 h-8 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container flex items-center justify-center font-headline text-label-sm shrink-0"
                              }
                            >
                              {"SC"}
                            </div>
                            <div>
                              <div
                                className={
                                  "font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                                }
                              >
                                {"Sofia Chen"}
                              </div>
                              <span
                                className={
                                  "inline-flex items-center px-1.5 py-0.5 rounded-sm bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container font-label text-label-sm"
                                }
                              >
                                {"VIP · 6 visits"}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className={"px-gutter-lg py-gutter-sm"}>
                          <div
                            className={
                              "font-body text-body-sm text-light-on-surface dark:text-dark-on-surface tabular-nums"
                            }
                          >
                            {"(650) 341-9904"}
                          </div>
                          <div
                            className={
                              "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                            }
                          >
                            {"sofia.chen@studio.io"}
                          </div>
                        </td>
                        <td className={"px-gutter-lg py-gutter-sm"}>
                          <div
                            className={
                              "font-body text-body-sm text-light-on-surface dark:text-dark-on-surface"
                            }
                          >
                            {"2024 Porsche 911 Carrera"}
                          </div>
                          <span
                            className={
                              "font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                            }
                          >
                            {"CA 911-SFC · +1 more"}
                          </span>
                        </td>
                        <td
                          className={
                            "px-gutter-lg py-gutter-sm font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap"
                          }
                        >
                          {"Dec 15, 2026"}
                        </td>
                        <td
                          className={
                            "px-gutter-lg py-gutter-sm font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface text-right tabular-nums whitespace-nowrap"
                          }
                        >
                          {"$8,920"}
                        </td>
                      </tr>
                      <tr
                        onClick={(event) => selectCustomer("david", event.currentTarget)}
                        className={
                          "customer-row cursor-pointer hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change"
                        }
                        data-segment={"repeat"}
                        data-search={"david okafor 2020 bmw x5 tx 419-bwp"}
                      >
                        <td className={"px-gutter-lg py-gutter-sm min-w-[180px]"}>
                          <div className={"flex items-center gap-gutter-sm"}>
                            <div
                              className={
                                "w-8 h-8 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container flex items-center justify-center font-headline text-label-sm shrink-0"
                              }
                            >
                              {"DO"}
                            </div>
                            <div>
                              <div
                                className={
                                  "font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                                }
                              >
                                {"David Okafor"}
                              </div>
                              <span
                                className={
                                  "inline-flex items-center px-1.5 py-0.5 rounded-sm bg-light-info-container dark:bg-dark-info-container text-light-on-info-container dark:text-dark-on-info-container font-label text-label-sm"
                                }
                              >
                                {"Repeat · 3 visits"}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className={"px-gutter-lg py-gutter-sm"}>
                          <div
                            className={
                              "font-body text-body-sm text-light-on-surface dark:text-dark-on-surface tabular-nums"
                            }
                          >
                            {"(415) 774-2019"}
                          </div>
                          <div
                            className={
                              "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                            }
                          >
                            {"d.okafor@gmail.com"}
                          </div>
                        </td>
                        <td className={"px-gutter-lg py-gutter-sm"}>
                          <div
                            className={
                              "font-body text-body-sm text-light-on-surface dark:text-dark-on-surface"
                            }
                          >
                            {"2020 BMW X5"}
                          </div>
                          <span
                            className={
                              "font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                            }
                          >
                            {"TX 419-BWP"}
                          </span>
                        </td>
                        <td
                          className={
                            "px-gutter-lg py-gutter-sm font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap"
                          }
                        >
                          {"Dec 15, 2026"}
                        </td>
                        <td
                          className={
                            "px-gutter-lg py-gutter-sm font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface text-right tabular-nums whitespace-nowrap"
                          }
                        >
                          {"$2,680"}
                        </td>
                      </tr>
                      <tr
                        onClick={(event) => selectCustomer("priya", event.currentTarget)}
                        className={
                          "customer-row cursor-pointer hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change"
                        }
                        data-segment={"new"}
                        data-search={"priya nair 2019 mercedes c300 ca 772-rmn"}
                      >
                        <td className={"px-gutter-lg py-gutter-sm min-w-[180px]"}>
                          <div className={"flex items-center gap-gutter-sm"}>
                            <div
                              className={
                                "w-8 h-8 rounded-full bg-light-surface-container-highest dark:bg-dark-surface-container-highest text-light-on-surface dark:text-dark-on-surface flex items-center justify-center font-headline text-label-sm shrink-0"
                              }
                            >
                              {"PN"}
                            </div>
                            <div>
                              <div
                                className={
                                  "font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                                }
                              >
                                {"Priya Nair"}
                              </div>
                              <span
                                className={
                                  "inline-flex items-center px-1.5 py-0.5 rounded-sm bg-light-warning-container dark:bg-dark-warning-container text-light-on-warning-container dark:text-dark-on-warning-container font-label text-label-sm"
                                }
                              >
                                {"New · 1 visit"}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className={"px-gutter-lg py-gutter-sm"}>
                          <div
                            className={
                              "font-body text-body-sm text-light-on-surface dark:text-dark-on-surface tabular-nums"
                            }
                          >
                            {"(510) 488-1203"}
                          </div>
                          <div
                            className={
                              "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                            }
                          >
                            {"priya.nair@icloud.com"}
                          </div>
                        </td>
                        <td className={"px-gutter-lg py-gutter-sm"}>
                          <div
                            className={
                              "font-body text-body-sm text-light-on-surface dark:text-dark-on-surface"
                            }
                          >
                            {"2019 Mercedes C300"}
                          </div>
                          <span
                            className={
                              "font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                            }
                          >
                            {"CA 772-RMN"}
                          </span>
                        </td>
                        <td
                          className={
                            "px-gutter-lg py-gutter-sm font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap"
                          }
                        >
                          {"Dec 15, 2026"}
                        </td>
                        <td
                          className={
                            "px-gutter-lg py-gutter-sm font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface text-right tabular-nums whitespace-nowrap"
                          }
                        >
                          {"$940"}
                        </td>
                      </tr>
                      <tr
                        onClick={(event) => selectCustomer("liam", event.currentTarget)}
                        className={
                          "customer-row cursor-pointer hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change"
                        }
                        data-segment={"repeat"}
                        data-search={"liam gallagher 2022 tesla model 3"}
                      >
                        <td className={"px-gutter-lg py-gutter-sm min-w-[180px]"}>
                          <div className={"flex items-center gap-gutter-sm"}>
                            <div
                              className={
                                "w-8 h-8 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container flex items-center justify-center font-headline text-label-sm shrink-0"
                              }
                            >
                              {"LG"}
                            </div>
                            <div>
                              <div
                                className={
                                  "font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                                }
                              >
                                {"Liam Gallagher"}
                              </div>
                              <span
                                className={
                                  "inline-flex items-center px-1.5 py-0.5 rounded-sm bg-light-info-container dark:bg-dark-info-container text-light-on-info-container dark:text-dark-on-info-container font-label text-label-sm"
                                }
                              >
                                {"Repeat · 4 visits"}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className={"px-gutter-lg py-gutter-sm"}>
                          <div
                            className={
                              "font-body text-body-sm text-light-on-surface dark:text-dark-on-surface tabular-nums"
                            }
                          >
                            {"(415) 913-7745"}
                          </div>
                          <div
                            className={
                              "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                            }
                          >
                            {"liam.g@proton.me"}
                          </div>
                        </td>
                        <td className={"px-gutter-lg py-gutter-sm"}>
                          <div
                            className={
                              "font-body text-body-sm text-light-on-surface dark:text-dark-on-surface"
                            }
                          >
                            {"2022 Tesla Model 3"}
                          </div>
                          <span
                            className={
                              "font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                            }
                          >
                            {"CA 9EV-402"}
                          </span>
                        </td>
                        <td
                          className={
                            "px-gutter-lg py-gutter-sm font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap"
                          }
                        >
                          {"Dec 11, 2026"}
                        </td>
                        <td
                          className={
                            "px-gutter-lg py-gutter-sm font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface text-right tabular-nums whitespace-nowrap"
                          }
                        >
                          {"$3,180"}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </article>

              <aside
                aria-label={"Selected customer profile"}
                className={
                  "xl:col-span-4 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-gutter-lg flex flex-col gap-gutter-lg"
                }
              >
                <header
                  className={
                    "flex items-start justify-between gap-gutter-sm border-b border-light-outline-variant dark:border-dark-outline-variant pb-gutter-md"
                  }
                >
                  <div className={"flex items-center gap-gutter-md"}>
                    <div
                      id={"prof-initials"}
                      className={
                        "w-12 h-12 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container flex items-center justify-center font-headline text-headline-sm shrink-0"
                      }
                    >
                      {"ER"}
                    </div>
                    <div>
                      <h2
                        id={"prof-name"}
                        className={
                          "font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface"
                        }
                      >
                        {"Elena Rostova"}
                      </h2>
                      <p
                        id={"prof-tier"}
                        className={"font-body text-body-sm text-light-success dark:text-dark-success"}
                      >
                        {"VIP Account · Member since 2023"}
                      </p>
                    </div>
                  </div>
                  <button
                    type={"button"}
                    onClick={(event) => document.getElementById("add-customer-modal").showModal()}
                    aria-label={"Edit customer profile"}
                    className={
                      "p-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
                    }
                  >
                    <span className={"material-symbols-outlined text-[18px]"}>{"edit"}</span>
                  </button>
                </header>

                <div className={"flex flex-col gap-gutter-sm"}>
                  <span
                    className={
                      "font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                    }
                  >
                    {"Contact Details"}
                  </span>
                  <div
                    className={
                      "flex items-center gap-gutter-sm font-body text-body-sm text-light-on-surface dark:text-dark-on-surface"
                    }
                  >
                    <span
                      className={
                        "material-symbols-outlined text-[16px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      }
                    >
                      {"call"}
                    </span>
                    <span id={"prof-phone"} className={"tabular-nums"}>
                      {"(415) 891-4420"}
                    </span>
                  </div>
                  <div
                    className={
                      "flex items-center gap-gutter-sm font-body text-body-sm text-light-on-surface dark:text-dark-on-surface"
                    }
                  >
                    <span
                      className={
                        "material-symbols-outlined text-[16px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      }
                    >
                      {"mail"}
                    </span>
                    <span id={"prof-email"}>{"elena.rostova@mail.com"}</span>
                  </div>
                  <div
                    className={
                      "flex items-center gap-gutter-sm font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }
                  >
                    <span className={"material-symbols-outlined text-[16px]"}>{"location_on"}</span>
                    <span id={"prof-address"}>{"240 Marina Blvd, Apt 4B · Pickup Eligible"}</span>
                  </div>
                </div>

                <div className={"flex flex-col gap-gutter-sm"}>
                  <div className={"flex items-center justify-between"}>
                    <span
                      className={
                        "font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                      }
                    >
                      {"Registered Vehicles"}
                    </span>
                    <span
                      id={"prof-veh-count"}
                      className={
                        "font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      }
                    >
                      {"2"}
                    </span>
                  </div>
                  <div id={"prof-vehicles"} className={"flex flex-col gap-gutter-sm"}>
                    <div
                      className={
                        "rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high p-gutter-sm flex items-center justify-between"
                      }
                    >
                      <div>
                        <p
                          className={
                            "font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                          }
                        >
                          {"2022 BMW M340i"}
                        </p>
                        <p
                          className={
                            "font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          }
                        >
                          {"CA 8492-KL · 28,410 mi"}
                        </p>
                      </div>
                      <span className={"font-label text-label-sm text-light-info dark:text-dark-info"}>
                        {"In Studio A"}
                      </span>
                    </div>
                    <div
                      className={
                        "rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high p-gutter-sm flex items-center justify-between"
                      }
                    >
                      <div>
                        <p
                          className={
                            "font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                          }
                        >
                          {"2020 MINI Cooper S"}
                        </p>
                        <p
                          className={
                            "font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          }
                        >
                          {"CA 3104-MN · 41,200 mi"}
                        </p>
                      </div>
                      <span
                        className={
                          "font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                        }
                      >
                        {"Idle"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className={"flex flex-col gap-gutter-sm"}>
                  <span
                    className={
                      "font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                    }
                  >
                    {"Recent Service History"}
                  </span>
                  <div
                    id={"prof-history"}
                    className={
                      "flex flex-col divide-y divide-light-outline-variant dark:divide-dark-outline-variant"
                    }
                  >
                    <div className={"py-gutter-xs flex items-center justify-between gap-gutter-sm"}>
                      <div>
                        <p
                          className={"font-body text-body-sm text-light-on-surface dark:text-dark-on-surface"}
                        >
                          {"PPF Front + Ceramic"}
                        </p>
                        <p
                          className={
                            "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          }
                        >
                          {"Dec 15, 2026 · BK-9041"}
                        </p>
                      </div>
                      <span
                        className={
                          "font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums"
                        }
                      >
                        {"$2,450"}
                      </span>
                    </div>
                    <div className={"py-gutter-xs flex items-center justify-between gap-gutter-sm"}>
                      <div>
                        <p
                          className={"font-body text-body-sm text-light-on-surface dark:text-dark-on-surface"}
                        >
                          {"Annual Synthetic Oil & Filter"}
                        </p>
                        <p
                          className={
                            "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          }
                        >
                          {"Aug 04, 2026 · AF-3812"}
                        </p>
                      </div>
                      <span
                        className={
                          "font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums"
                        }
                      >
                        {"$320"}
                      </span>
                    </div>
                  </div>
                </div>

                <footer
                  className={
                    "pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant grid grid-cols-2 gap-gutter-sm"
                  }
                >
                  <a
                    href={"#bookings"}
                    className={
                      "inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-label text-label-lg text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high"
                    }
                  >
                    <span>{"New Booking"}</span>
                  </a>
                  <button
                    type={"button"}
                    className={
                      "inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-90"
                    }
                  >
                    <span>{"New Job Card"}</span>
                  </button>
                </footer>
              </aside>
            </section>
          </Live></main>
        </div>
      </div>

      <dialog
        id={"add-customer-modal"}
        aria-labelledby={"add-customer-title"}
        aria-describedby={"add-customer-desc"}
        className={
          "rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface p-0 w-full max-w-lg shadow-xl backdrop:bg-light-scrim/50"
        }
      >
        <header
          className={
            "flex items-start justify-between gap-gutter-md px-gutter-xl py-gutter-lg border-b border-light-outline-variant dark:border-dark-outline-variant"
          }
        >
          <div>
            <h2 id={"add-customer-title"} className={"font-headline text-headline-sm"}>
              {"Add Customer Account"}
            </h2>
            <p
              id={"add-customer-desc"}
              className={
                "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
              }
            >
              {"Register owner contact info and primary vehicle."}
            </p>
          </div>
          <button
            type={"button"}
            onClick={(event) => document.getElementById("add-customer-modal").close()}
            aria-label={"Close dialog"}
            className={
              "p-1 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high"
            }
          >
            <span className={"material-symbols-outlined text-[20px]"}>{"close"}</span>
          </button>
        </header>
        <form className={"px-gutter-xl py-gutter-lg flex flex-col gap-gutter-md"}>
          <div className={"grid grid-cols-2 gap-gutter-md"}>
            <label className={"flex flex-col gap-gutter-xs"}>
              <span className={"font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"}>
                {"Full Name"}
              </span>
              <input
                type={"text"}
                placeholder={"e.g. Jordan Blake"}
                className={
                  "w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary dark:focus:border-dark-primary focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus:outline-none"
                }
              />
            </label>
            <label className={"flex flex-col gap-gutter-xs"}>
              <span className={"font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"}>
                {"Phone Number"}
              </span>
              <input
                type={"tel"}
                placeholder={"(415) 555-0192"}
                className={
                  "w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary dark:focus:border-dark-primary focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus:outline-none"
                }
              />
            </label>
          </div>
          <label className={"flex flex-col gap-gutter-xs"}>
            <span className={"font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"}>
              {"Primary Vehicle & Plate"}
            </span>
            <input
              type={"text"}
              placeholder={"e.g. 2023 Audi RS5 · CA 482-JKL"}
              className={
                "w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary dark:focus:border-dark-primary focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus:outline-none"
              }
            />
          </label>
        </form>
        <footer
          className={
            "flex items-center justify-end gap-gutter-sm px-gutter-xl py-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high"
          }
        >
          <button
            type={"button"}
            onClick={(event) => document.getElementById("add-customer-modal").close()}
            className={
              "px-gutter-lg py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-label text-label-lg"
            }
          >
            <span>{"Cancel"}</span>
          </button>
          <button
            type={"button"}
            onClick={(event) => document.getElementById("add-customer-modal").close()}
            className={
              "px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg"
            }
          >
            <span>{"Save Customer"}</span>
          </button>
        </footer>
      </dialog>

      <MobileMenu route={route} />
    </>
  );
}
