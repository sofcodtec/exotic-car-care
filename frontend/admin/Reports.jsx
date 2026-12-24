import Live from "./Live";
import React from "react";
import { Sidebar, MobileMenu } from "./Navigation";
export default function Reports({ route, dark, toggleTheme }) {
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
                  "lg:hidden inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant dark:border-dark-outline-variant"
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
                    "w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container pl-9 pr-gutter-md py-gutter-sm font-body text-body-md focus:border-light-primary dark:focus:border-dark-primary focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus:outline-none"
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
                  "inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant dark:border-dark-outline-variant"
                }
              >
                <span id={"theme-icon"} className={"material-symbols-outlined text-[20px]"}>
                  {dark ? "light_mode" : "dark_mode"}
                </span>
              </button>
              <button
                type={"button"}
                aria-label={"Notifications"}
                className={
                  "relative inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant dark:border-dark-outline-variant"
                }
              >
                <span className={"material-symbols-outlined text-[20px]"}>{"notifications"}</span>
                <span
                  className={
                    "absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-light-primary dark:bg-dark-primary"
                  }
                />
              </button>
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
                  {"AR"}
                </div>
                <div className={"hidden sm:flex flex-col"}>
                  <span className={"font-label text-label-lg leading-tight"}>{"Alex Rivera"}</span>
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
                  <span>{"Business"}</span>
                  <span className={"material-symbols-outlined text-[14px]"} aria-hidden={"true"}>
                    {"chevron_right"}
                  </span>
                  <span className={"text-light-on-surface dark:text-dark-on-surface font-medium"}>
                    {"Reports"}
                  </span>
                </nav>
                <div className={"flex flex-wrap items-baseline gap-gutter-md"}>
                  <h1 className={"font-headline text-headline-lg"}>{"Reports & Analytics"}</h1>
                  <span
                    className={
                      "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }
                  >
                    {"Service-line profitability, bay efficiency & retention"}
                  </span>
                </div>
              </div>
              <button
                type={"button"}
                className={
                  "inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-label text-label-lg"
                }
              >
                <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
                  {"download"}
                </span>
                <span>{"Export CSV Report"}</span>
              </button>
            </section>
            <section className={"grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md items-stretch"}>
              <article
                className={
                  "rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-gutter-lg flex flex-col justify-between gap-gutter-sm"
                }
              >
                <header className={"flex items-center justify-between"}>
                  <h2
                    className={
                      "font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }
                  >
                    {"Avg Ticket Size"}
                  </h2>
                  <span
                    className={
                      "material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary"
                    }
                  >
                    {"receipt"}
                  </span>
                </header>
                <div className={"flex items-baseline justify-between"}>
                  <span className={"font-headline text-headline-lg tabular-nums"}>{"$1,045"}</span>
                  <span className={"font-body text-body-sm text-light-success dark:text-dark-success"}>
                    {"+$85 vs Q3"}
                  </span>
                </div>
              </article>
              <article
                className={
                  "rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-gutter-lg flex flex-col justify-between gap-gutter-sm"
                }
              >
                <header className={"flex items-center justify-between"}>
                  <h2
                    className={
                      "font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }
                  >
                    {"Bay Efficiency"}
                  </h2>
                  <span
                    className={
                      "material-symbols-outlined text-[18px] text-light-secondary dark:text-dark-secondary"
                    }
                  >
                    {"speed"}
                  </span>
                </header>
                <div className={"flex items-baseline justify-between"}>
                  <span className={"font-headline text-headline-lg tabular-nums"}>{"92%"}</span>
                  <span
                    className={
                      "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }
                  >
                    {"8 of 8 bays"}
                  </span>
                </div>
              </article>
              <article
                className={
                  "rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-gutter-lg flex flex-col justify-between gap-gutter-sm"
                }
              >
                <header className={"flex items-center justify-between"}>
                  <h2
                    className={
                      "font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }
                  >
                    {"Repeat Retention"}
                  </h2>
                  <span
                    className={
                      "material-symbols-outlined text-[18px] text-light-tertiary dark:text-dark-tertiary"
                    }
                  >
                    {"repeat"}
                  </span>
                </header>
                <div className={"flex items-baseline justify-between"}>
                  <span className={"font-headline text-headline-lg tabular-nums"}>{"78%"}</span>
                  <span className={"font-body text-body-sm text-light-success dark:text-dark-success"}>
                    {"12-month window"}
                  </span>
                </div>
              </article>
              <article
                className={
                  "rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-gutter-lg flex flex-col justify-between gap-gutter-sm"
                }
              >
                <header className={"flex items-center justify-between"}>
                  <h2
                    className={
                      "font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }
                  >
                    {"Avg Turnaround"}
                  </h2>
                  <span
                    className={
                      "material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary"
                    }
                  >
                    {"schedule"}
                  </span>
                </header>
                <div className={"flex items-baseline justify-between"}>
                  <span className={"font-headline text-headline-lg tabular-nums"}>{"4.2 hrs"}</span>
                  <span
                    className={
                      "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }
                  >
                    {"Mechanical jobs"}
                  </span>
                </div>
              </article>
            </section>
            <section
              className={
                "rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-gutter-lg flex flex-col gap-gutter-md"
              }
            >
              <h2 className={"font-headline text-headline-sm"}>{"Revenue by Service Line (2026 YTD)"}</h2>
              <div className={"flex flex-col gap-gutter-md"}>
                <div className={"flex flex-col gap-1"}>
                  <div className={"flex justify-between font-label text-label-lg"}>
                    <span>{"Mechanical Repairs & Maintenance"}</span>
                    <span className={"font-mono text-mono-sm tabular-nums"}>{"$74,200 (40%)"}</span>
                  </div>
                  <div
                    className={
                      "w-full h-2.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden"
                    }
                  >
                    <div className={"h-full rounded-full bg-light-primary dark:bg-dark-primary w-[40%]"} />
                  </div>
                </div>
                <div className={"flex flex-col gap-1"}>
                  <div className={"flex justify-between font-label text-label-lg"}>
                    <span>{"Ceramic Coating, PPF & Detailing"}</span>
                    <span className={"font-mono text-mono-sm tabular-nums"}>{"$56,800 (31%)"}</span>
                  </div>
                  <div
                    className={
                      "w-full h-2.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden"
                    }
                  >
                    <div
                      className={"h-full rounded-full bg-light-secondary dark:bg-dark-secondary w-[31%]"}
                    />
                  </div>
                </div>
                <div className={"flex flex-col gap-1"}>
                  <div className={"flex justify-between font-label text-label-lg"}>
                    <span>{"Tyre, Wheel & Alignment"}</span>
                    <span className={"font-mono text-mono-sm tabular-nums"}>{"$26,400 (14%)"}</span>
                  </div>
                  <div
                    className={
                      "w-full h-2.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden"
                    }
                  >
                    <div className={"h-full rounded-full bg-light-tertiary dark:bg-dark-tertiary w-[14%]"} />
                  </div>
                </div>
                <div className={"flex flex-col gap-1"}>
                  <div className={"flex justify-between font-label text-label-lg"}>
                    <span>{"Denting, Painting & AC / Electrical"}</span>
                    <span className={"font-mono text-mono-sm tabular-nums"}>{"$27,250 (15%)"}</span>
                  </div>
                  <div
                    className={
                      "w-full h-2.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden"
                    }
                  >
                    <div className={"h-full rounded-full bg-light-info dark:bg-dark-info w-[15%]"} />
                  </div>
                </div>
              </div>
            </section>
          </Live></main>
        </div>
      </div>
      <MobileMenu route={route} />
    </>
  );
}
