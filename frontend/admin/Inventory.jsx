import Live from "./Live";
import React from "react";
import { Sidebar, MobileMenu } from "./Navigation";
export default function Inventory({ route, dark, toggleTheme }) {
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
                  <span>{"Garage & Fleet"}</span>
                  <span className={"material-symbols-outlined text-[14px]"} aria-hidden={"true"}>
                    {"chevron_right"}
                  </span>
                  <span className={"text-light-on-surface dark:text-dark-on-surface font-medium"}>
                    {"Inventory"}
                  </span>
                </nav>
                <div className={"flex flex-wrap items-baseline gap-gutter-md"}>
                  <h1 className={"font-headline text-headline-lg"}>{"Inventory & Parts Stock"}</h1>
                  <span
                    className={
                      "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }
                  >
                    {"348 active SKUs · 4 items below reorder point"}
                  </span>
                </div>
              </div>
              <button
                type={"button"}
                onClick={(event) => document.getElementById("po-modal").showModal()}
                className={
                  "inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-90"
                }
              >
                <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
                  {"add_shopping_cart"}
                </span>
                <span>{"Create Purchase Order"}</span>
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
                    {"Total SKUs"}
                  </h2>
                  <span
                    className={
                      "material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary"
                    }
                  >
                    {"inventory_2"}
                  </span>
                </header>
                <div className={"flex items-baseline justify-between"}>
                  <span className={"font-headline text-headline-lg tabular-nums"}>{"348"}</span>
                  <span
                    className={
                      "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }
                  >
                    {"6 categories"}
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
                    {"Stock Valuation"}
                  </h2>
                  <span
                    className={
                      "material-symbols-outlined text-[18px] text-light-secondary dark:text-dark-secondary"
                    }
                  >
                    {"payments"}
                  </span>
                </header>
                <div className={"flex items-baseline justify-between"}>
                  <span className={"font-headline text-headline-lg tabular-nums"}>{"$64,280"}</span>
                  <span className={"font-body text-body-sm text-light-success dark:text-dark-success"}>
                    {"Audited Dec 1"}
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
                    {"Critical Low"}
                  </h2>
                  <span
                    className={"material-symbols-outlined text-[18px] text-light-error dark:text-dark-error"}
                  >
                    {"error"}
                  </span>
                </header>
                <div className={"flex items-baseline justify-between"}>
                  <span className={"font-headline text-headline-lg tabular-nums"}>{"2"}</span>
                  <span className={"font-body text-body-sm text-light-error dark:text-dark-error"}>
                    {"Immediate PO needed"}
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
                    {"Low Stock"}
                  </h2>
                  <span
                    className={
                      "material-symbols-outlined text-[18px] text-light-warning dark:text-dark-warning"
                    }
                  >
                    {"warning"}
                  </span>
                </header>
                <div className={"flex items-baseline justify-between"}>
                  <span className={"font-headline text-headline-lg tabular-nums"}>{"2"}</span>
                  <span className={"font-body text-body-sm text-light-warning dark:text-dark-warning"}>
                    {"Below min threshold"}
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
                        {"SKU & Item"}
                      </th>
                      <th
                        scope={"col"}
                        className={
                          "px-gutter-lg py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                        }
                      >
                        {"Category"}
                      </th>
                      <th
                        scope={"col"}
                        className={
                          "px-gutter-lg py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                        }
                      >
                        {"On Hand / Min"}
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
                        {"Unit Cost"}
                      </th>
                    </tr>
                  </thead>
                  <tbody className={"divide-y divide-light-outline-variant dark:divide-dark-outline-variant"}>
                    <tr>
                      <td className={"px-gutter-lg py-gutter-sm min-w-[180px]"}>
                        <div className={"font-label text-label-lg"}>{"Castrol EDGE 5W-30 Euro"}</div>
                        <div
                          className={
                            "font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          }
                        >
                          {"OIL-5W30"}
                        </div>
                      </td>
                      <td className={"px-gutter-lg py-gutter-sm font-body text-body-sm whitespace-nowrap"}>
                        {"Lubricants & Fluids"}
                      </td>
                      <td
                        className={
                          "px-gutter-lg py-gutter-sm font-mono text-mono-sm tabular-nums whitespace-nowrap"
                        }
                      >
                        {"4 L / 20 L"}
                      </td>
                      <td className={"px-gutter-lg py-gutter-sm whitespace-nowrap"}>
                        <span
                          className={
                            "px-2 py-0.5 rounded-sm bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container font-label text-label-sm"
                          }
                        >
                          {"Critical Low"}
                        </span>
                      </td>
                      <td
                        className={"px-gutter-lg py-gutter-sm font-mono text-mono-sm text-right tabular-nums"}
                      >
                        {"$14.50"}
                      </td>
                    </tr>
                    <tr>
                      <td className={"px-gutter-lg py-gutter-sm min-w-[180px]"}>
                        <div className={"font-label text-label-lg"}>{'XPEL Ultimate Plus PPF 60"'}</div>
                        <div
                          className={
                            "font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          }
                        >
                          {"PPF-XPEL"}
                        </div>
                      </td>
                      <td className={"px-gutter-lg py-gutter-sm font-body text-body-sm whitespace-nowrap"}>
                        {"PPF & Ceramic"}
                      </td>
                      <td
                        className={
                          "px-gutter-lg py-gutter-sm font-mono text-mono-sm tabular-nums whitespace-nowrap"
                        }
                      >
                        {"1.5 rolls / 4 rolls"}
                      </td>
                      <td className={"px-gutter-lg py-gutter-sm whitespace-nowrap"}>
                        <span
                          className={
                            "px-2 py-0.5 rounded-sm bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container font-label text-label-sm"
                          }
                        >
                          {"Critical Low"}
                        </span>
                      </td>
                      <td
                        className={"px-gutter-lg py-gutter-sm font-mono text-mono-sm text-right tabular-nums"}
                      >
                        {"$1,420.00"}
                      </td>
                    </tr>
                    <tr>
                      <td className={"px-gutter-lg py-gutter-sm min-w-[180px]"}>
                        <div className={"font-label text-label-lg"}>{"Bosch QuietCast Front Pads"}</div>
                        <div
                          className={
                            "font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          }
                        >
                          {"BRK-F22"}
                        </div>
                      </td>
                      <td className={"px-gutter-lg py-gutter-sm font-body text-body-sm whitespace-nowrap"}>
                        {"Brakes & Suspension"}
                      </td>
                      <td
                        className={
                          "px-gutter-lg py-gutter-sm font-mono text-mono-sm tabular-nums whitespace-nowrap"
                        }
                      >
                        {"3 sets / 8 sets"}
                      </td>
                      <td className={"px-gutter-lg py-gutter-sm whitespace-nowrap"}>
                        <span
                          className={
                            "px-2 py-0.5 rounded-sm bg-light-warning-container dark:bg-dark-warning-container text-light-on-warning-container dark:text-dark-on-warning-container font-label text-label-sm"
                          }
                        >
                          {"Low Stock"}
                        </span>
                      </td>
                      <td
                        className={"px-gutter-lg py-gutter-sm font-mono text-mono-sm text-right tabular-nums"}
                      >
                        {"$88.00"}
                      </td>
                    </tr>
                    <tr>
                      <td className={"px-gutter-lg py-gutter-sm min-w-[180px]"}>
                        <div className={"font-label text-label-lg"}>
                          {"Michelin Pilot Sport 4S 245/35R19"}
                        </div>
                        <div
                          className={
                            "font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          }
                        >
                          {"TYR-PS4S"}
                        </div>
                      </td>
                      <td className={"px-gutter-lg py-gutter-sm font-body text-body-sm whitespace-nowrap"}>
                        {"Tyres & Wheels"}
                      </td>
                      <td
                        className={
                          "px-gutter-lg py-gutter-sm font-mono text-mono-sm tabular-nums whitespace-nowrap"
                        }
                      >
                        {"12 units / 6 units"}
                      </td>
                      <td className={"px-gutter-lg py-gutter-sm whitespace-nowrap"}>
                        <span
                          className={
                            "px-2 py-0.5 rounded-sm bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container font-label text-label-sm"
                          }
                        >
                          {"In Stock"}
                        </span>
                      </td>
                      <td
                        className={"px-gutter-lg py-gutter-sm font-mono text-mono-sm text-right tabular-nums"}
                      >
                        {"$315.00"}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>
          </Live></main>
        </div>
      </div>
      <dialog
        id={"po-modal"}
        aria-labelledby={"po-title"}
        className={
          "rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface p-0 w-full max-w-lg shadow-xl backdrop:bg-light-scrim/50"
        }
      >
        <header
          className={
            "flex items-center justify-between px-gutter-xl py-gutter-lg border-b border-light-outline-variant dark:border-dark-outline-variant"
          }
        >
          <h2 id={"po-title"} className={"font-headline text-headline-sm"}>
            {"Create Purchase Order"}
          </h2>
          <button
            type={"button"}
            onClick={(event) => document.getElementById("po-modal").close()}
            aria-label={"Close dialog"}
            className={"p-1 rounded"}
          >
            <span className={"material-symbols-outlined text-[20px]"}>{"close"}</span>
          </button>
        </header>
        <form className={"px-gutter-xl py-gutter-lg flex flex-col gap-gutter-md"}>
          <label className={"flex flex-col gap-gutter-xs"}>
            <span className={"font-label text-label-lg"}>{"Part / Consumable"}</span>
            <select
              className={
                "w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md focus:border-light-primary dark:focus:border-dark-primary focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus:outline-none"
              }
            >
              <option>{"OIL-5W30 · Castrol EDGE 5W-30 (Order 40 L)"}</option>
              <option>{'PPF-XPEL · XPEL Ultimate Plus 60" (Order 4 rolls)'}</option>
            </select>
          </label>
        </form>
        <footer
          className={
            "flex items-center justify-end gap-gutter-sm px-gutter-xl py-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high"
          }
        >
          <button
            type={"button"}
            onClick={(event) => document.getElementById("po-modal").close()}
            className={
              "px-gutter-lg py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-lg"
            }
          >
            {"Cancel"}
          </button>
          <button
            type={"button"}
            onClick={(event) => document.getElementById("po-modal").close()}
            className={
              "px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg"
            }
          >
            {"Submit PO"}
          </button>
        </footer>
      </dialog>
      <MobileMenu route={route} />
    </>
  );
}
