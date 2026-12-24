import Live from "./Live";
import React from "react";
import { Sidebar, MobileMenu } from "./Navigation";
export default function Finance({ route, dark, toggleTheme }) {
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
                    {"Finance"}
                  </span>
                </nav>
                <div className={"flex flex-wrap items-baseline gap-gutter-md"}>
                  <h1 className={"font-headline text-headline-lg"}>{"Finance & Invoicing"}</h1>
                  <span
                    className={
                      "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }
                  >
                    {"Customer invoices, parts expenses & daily settlements"}
                  </span>
                </div>
              </div>
              <button
                type={"button"}
                className={
                  "inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-90"
                }
              >
                <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
                  {"receipt_long"}
                </span>
                <span>{"Create Invoice"}</span>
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
                    {"YTD Revenue"}
                  </h2>
                  <span
                    className={
                      "material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary"
                    }
                  >
                    {"payments"}
                  </span>
                </header>
                <div className={"flex items-baseline justify-between"}>
                  <span className={"font-headline text-headline-lg tabular-nums"}>{"$184,650"}</span>
                  <span
                    className={
                      "font-body text-body-sm text-light-success dark:text-dark-success tabular-nums"
                    }
                  >
                    {"+18.4% YoY"}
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
                    {"Pending Invoices"}
                  </h2>
                  <span
                    className={
                      "material-symbols-outlined text-[18px] text-light-warning dark:text-dark-warning"
                    }
                  >
                    {"pending"}
                  </span>
                </header>
                <div className={"flex items-baseline justify-between"}>
                  <span className={"font-headline text-headline-lg tabular-nums"}>{"$6,840"}</span>
                  <span className={"font-body text-body-sm text-light-warning dark:text-dark-warning"}>
                    {"5 open accounts"}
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
                    {"Parts & Ops Expense"}
                  </h2>
                  <span
                    className={
                      "material-symbols-outlined text-[18px] text-light-tertiary dark:text-dark-tertiary"
                    }
                  >
                    {"shopping_bag"}
                  </span>
                </header>
                <div className={"flex items-baseline justify-between"}>
                  <span className={"font-headline text-headline-lg tabular-nums"}>{"$52,190"}</span>
                  <span
                    className={
                      "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }
                  >
                    {"Q4 supplier spend"}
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
                    {"Net Margin"}
                  </h2>
                  <span
                    className={
                      "material-symbols-outlined text-[18px] text-light-secondary dark:text-dark-secondary"
                    }
                  >
                    {"trending_up"}
                  </span>
                </header>
                <div className={"flex items-baseline justify-between"}>
                  <span className={"font-headline text-headline-lg tabular-nums"}>{"38.4%"}</span>
                  <span className={"font-body text-body-sm text-light-success dark:text-dark-success"}>
                    {"+2.1 pts"}
                  </span>
                </div>
              </article>
            </section>
            <section
              className={
                "rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container overflow-hidden"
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
                        {"Invoice"}
                      </th>
                      <th
                        scope={"col"}
                        className={
                          "px-gutter-lg py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                        }
                      >
                        {"Customer & Job"}
                      </th>
                      <th
                        scope={"col"}
                        className={
                          "px-gutter-lg py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                        }
                      >
                        {"Method"}
                      </th>
                      <th
                        scope={"col"}
                        className={
                          "px-gutter-lg py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                        }
                      >
                        {"Status"}
                      </th>
                      <th
                        scope={"col"}
                        className={
                          "px-gutter-lg py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase text-right"
                        }
                      >
                        {"Amount"}
                      </th>
                    </tr>
                  </thead>
                  <tbody className={"divide-y divide-light-outline-variant dark:divide-dark-outline-variant"}>
                    <tr>
                      <td className={"px-gutter-lg py-gutter-sm font-mono text-mono-sm whitespace-nowrap"}>
                        {"INV-8841"}
                      </td>
                      <td className={"px-gutter-lg py-gutter-sm min-w-[180px]"}>
                        <div className={"font-label text-label-lg"}>{"Elena Rostova"}</div>
                        <div
                          className={
                            "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          }
                        >
                          {"AF-4092 · PPF Front + Ceramic"}
                        </div>
                      </td>
                      <td className={"px-gutter-lg py-gutter-sm font-body text-body-sm whitespace-nowrap"}>
                        {"Card (Visa ••4218)"}
                      </td>
                      <td className={"px-gutter-lg py-gutter-sm whitespace-nowrap"}>
                        <span
                          className={
                            "px-2 py-0.5 rounded-sm bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container font-label text-label-sm"
                          }
                        >
                          {"Paid"}
                        </span>
                      </td>
                      <td
                        className={"px-gutter-lg py-gutter-sm font-mono text-mono-sm text-right tabular-nums"}
                      >
                        {"$2,450"}
                      </td>
                    </tr>
                    <tr>
                      <td className={"px-gutter-lg py-gutter-sm font-mono text-mono-sm whitespace-nowrap"}>
                        {"INV-8840"}
                      </td>
                      <td className={"px-gutter-lg py-gutter-sm min-w-[180px]"}>
                        <div className={"font-label text-label-lg"}>{"Sofia Chen"}</div>
                        <div
                          className={
                            "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          }
                        >
                          {"AF-4082 · 9H Ceramic Coating"}
                        </div>
                      </td>
                      <td className={"px-gutter-lg py-gutter-sm font-body text-body-sm whitespace-nowrap"}>
                        {"Bank Transfer"}
                      </td>
                      <td className={"px-gutter-lg py-gutter-sm whitespace-nowrap"}>
                        <span
                          className={
                            "px-2 py-0.5 rounded-sm bg-light-warning-container dark:bg-dark-warning-container text-light-on-warning-container dark:text-dark-on-warning-container font-label text-label-sm"
                          }
                        >
                          {"Pending"}
                        </span>
                      </td>
                      <td
                        className={"px-gutter-lg py-gutter-sm font-mono text-mono-sm text-right tabular-nums"}
                      >
                        {"$1,690"}
                      </td>
                    </tr>
                    <tr>
                      <td className={"px-gutter-lg py-gutter-sm font-mono text-mono-sm whitespace-nowrap"}>
                        {"INV-8839"}
                      </td>
                      <td className={"px-gutter-lg py-gutter-sm min-w-[180px]"}>
                        <div className={"font-label text-label-lg"}>{"David Okafor"}</div>
                        <div
                          className={
                            "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          }
                        >
                          {"AF-4086 · Brake Pads & Rotors"}
                        </div>
                      </td>
                      <td className={"px-gutter-lg py-gutter-sm font-body text-body-sm whitespace-nowrap"}>
                        {"Card (Amex ••1004)"}
                      </td>
                      <td className={"px-gutter-lg py-gutter-sm whitespace-nowrap"}>
                        <span
                          className={
                            "px-2 py-0.5 rounded-sm bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container font-label text-label-sm"
                          }
                        >
                          {"Paid"}
                        </span>
                      </td>
                      <td
                        className={"px-gutter-lg py-gutter-sm font-mono text-mono-sm text-right tabular-nums"}
                      >
                        {"$1,120"}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>
          </Live></main>
        </div>
      </div>
      <MobileMenu route={route} />
    </>
  );
}
