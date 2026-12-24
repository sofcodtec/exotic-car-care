import Live from "./Live";
import React from "react";
import { Sidebar, MobileMenu } from "./Navigation";
export default function HomeServices({ route, dark, toggleTheme }) {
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
                  <span>{"Operations"}</span>
                  <span className={"material-symbols-outlined text-[14px]"} aria-hidden={"true"}>
                    {"chevron_right"}
                  </span>
                  <span className={"text-light-on-surface dark:text-dark-on-surface font-medium"}>
                    {"Home Services"}
                  </span>
                </nav>
                <div className={"flex flex-wrap items-baseline gap-gutter-md"}>
                  <h1
                    className={
                      "font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface"
                    }
                  >
                    {"Home Services Dispatch"}
                  </h1>
                  <span
                    className={
                      "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }
                  >
                    {"Mobile vans · On-site diagnostics, battery & detailing"}
                  </span>
                </div>
              </div>
              <button
                type={"button"}
                onClick={(event) => document.getElementById("dispatch-van-modal").showModal()}
                className={
                  "inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-90"
                }
              >
                <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
                  {"add"}
                </span>
                <span>{"Schedule Home Visit"}</span>
              </button>
            </section>

            <section
              aria-label={"Active mobile service vans"}
              className={"grid grid-cols-1 md:grid-cols-3 gap-gutter-md"}
            >
              <article
                className={
                  "rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-gutter-lg flex flex-col gap-gutter-sm"
                }
              >
                <header className={"flex items-center justify-between"}>
                  <span className={"font-headline text-headline-sm"}>{"Van 01 · Diagnostics & Battery"}</span>
                  <span
                    className={
                      "px-2 py-0.5 rounded-sm bg-light-info-container dark:bg-dark-info-container text-light-on-info-container dark:text-dark-on-info-container font-label text-label-sm"
                    }
                  >
                    {"En Route"}
                  </span>
                </header>
                <p
                  className={
                    "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  }
                >
                  {"Tech: Maya Lin · 3 stops scheduled"}
                </p>
                <p className={"font-mono text-mono-sm text-light-primary dark:text-dark-primary"}>
                  {"ETA 11:30 AM · 812 Divisadero St"}
                </p>
              </article>
              <article
                className={
                  "rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-gutter-lg flex flex-col gap-gutter-sm"
                }
              >
                <header className={"flex items-center justify-between"}>
                  <span className={"font-headline text-headline-sm"}>{"Van 02 · Mobile Detailing"}</span>
                  <span
                    className={
                      "px-2 py-0.5 rounded-sm bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container font-label text-label-sm"
                    }
                  >
                    {"On Site"}
                  </span>
                </header>
                <p
                  className={
                    "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  }
                >
                  {"Tech: Devon Brooks · 2 stops scheduled"}
                </p>
                <p className={"font-mono text-mono-sm text-light-secondary dark:text-dark-secondary"}>
                  {"Pacific Heights · Ceramic Maintenance Wash"}
                </p>
              </article>
              <article
                className={
                  "rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-gutter-lg flex flex-col gap-gutter-sm"
                }
              >
                <header className={"flex items-center justify-between"}>
                  <span className={"font-headline text-headline-sm"}>{"Van 03 · Tyre & Express"}</span>
                  <span
                    className={
                      "px-2 py-0.5 rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-label text-label-sm"
                    }
                  >
                    {"Available"}
                  </span>
                </header>
                <p
                  className={
                    "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  }
                >
                  {"Tech: Leo Vargas · 1 stop afternoon"}
                </p>
                <p
                  className={
                    "font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  }
                >
                  {"Standby at Exotic Car Care"}
                </p>
              </article>
            </section>

            <section
              className={
                "rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container overflow-hidden"
              }
            >
              <header
                className={
                  "px-gutter-lg py-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between"
                }
              >
                <h2 className={"font-headline text-headline-sm"}>{"Today's Home-Service Queue"}</h2>
                <span
                  className={
                    "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  }
                >
                  {"6 visits"}
                </span>
              </header>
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
                        {"Time"}
                      </th>
                      <th
                        scope={"col"}
                        className={
                          "px-gutter-lg py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                        }
                      >
                        {"Customer & Address"}
                      </th>
                      <th
                        scope={"col"}
                        className={
                          "px-gutter-lg py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                        }
                      >
                        {"Vehicle & Service"}
                      </th>
                      <th
                        scope={"col"}
                        className={
                          "px-gutter-lg py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                        }
                      >
                        {"Van"}
                      </th>
                      <th
                        scope={"col"}
                        className={
                          "px-gutter-lg py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                        }
                      >
                        {"Status"}
                      </th>
                    </tr>
                  </thead>
                  <tbody className={"divide-y divide-light-outline-variant dark:divide-dark-outline-variant"}>
                    <tr>
                      <td
                        className={
                          "px-gutter-lg py-gutter-sm font-mono text-mono-sm tabular-nums whitespace-nowrap"
                        }
                      >
                        {"11:30 AM"}
                      </td>
                      <td className={"px-gutter-lg py-gutter-sm min-w-[180px]"}>
                        <div className={"font-label text-label-lg"}>{"Marcus Vance"}</div>
                        <div
                          className={
                            "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          }
                        >
                          {"812 Divisadero St"}
                        </div>
                      </td>
                      <td className={"px-gutter-lg py-gutter-sm"}>
                        <div className={"font-body text-body-sm"}>
                          {"2021 Audi Q7 · AGM Battery & OBD Scan"}
                        </div>
                      </td>
                      <td className={"px-gutter-lg py-gutter-sm font-body text-body-sm whitespace-nowrap"}>
                        {"Van 01 · Maya"}
                      </td>
                      <td className={"px-gutter-lg py-gutter-sm whitespace-nowrap"}>
                        <span
                          className={
                            "px-2 py-0.5 rounded-sm bg-light-info-container dark:bg-dark-info-container text-light-on-info-container dark:text-dark-on-info-container font-label text-label-sm"
                          }
                        >
                          {"En Route"}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td
                        className={
                          "px-gutter-lg py-gutter-sm font-mono text-mono-sm tabular-nums whitespace-nowrap"
                        }
                      >
                        {"12:00 PM"}
                      </td>
                      <td className={"px-gutter-lg py-gutter-sm min-w-[180px]"}>
                        <div className={"font-label text-label-lg"}>{"Claire Bennett"}</div>
                        <div
                          className={
                            "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          }
                        >
                          {"2190 Broadway"}
                        </div>
                      </td>
                      <td className={"px-gutter-lg py-gutter-sm"}>
                        <div className={"font-body text-body-sm"}>
                          {"2023 Rivian R1S · Ceramic Maintenance Wash"}
                        </div>
                      </td>
                      <td className={"px-gutter-lg py-gutter-sm font-body text-body-sm whitespace-nowrap"}>
                        {"Van 02 · Devon"}
                      </td>
                      <td className={"px-gutter-lg py-gutter-sm whitespace-nowrap"}>
                        <span
                          className={
                            "px-2 py-0.5 rounded-sm bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container font-label text-label-sm"
                          }
                        >
                          {"In Progress"}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td
                        className={
                          "px-gutter-lg py-gutter-sm font-mono text-mono-sm tabular-nums whitespace-nowrap"
                        }
                      >
                        {"02:15 PM"}
                      </td>
                      <td className={"px-gutter-lg py-gutter-sm min-w-[180px]"}>
                        <div className={"font-label text-label-lg"}>{"Arjun Mehta"}</div>
                        <div
                          className={
                            "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          }
                        >
                          {"440 Spear St"}
                        </div>
                      </td>
                      <td className={"px-gutter-lg py-gutter-sm"}>
                        <div className={"font-body text-body-sm"}>
                          {"2021 Porsche Taycan · Flat Tyre Repair"}
                        </div>
                      </td>
                      <td className={"px-gutter-lg py-gutter-sm font-body text-body-sm whitespace-nowrap"}>
                        {"Van 03 · Leo"}
                      </td>
                      <td className={"px-gutter-lg py-gutter-sm whitespace-nowrap"}>
                        <span
                          className={
                            "px-2 py-0.5 rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-label text-label-sm"
                          }
                        >
                          {"Scheduled"}
                        </span>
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
        id={"dispatch-van-modal"}
        aria-labelledby={"dispatch-title"}
        className={
          "rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface p-0 w-full max-w-lg shadow-xl backdrop:bg-light-scrim/50"
        }
      >
        <header
          className={
            "flex items-center justify-between px-gutter-xl py-gutter-lg border-b border-light-outline-variant dark:border-dark-outline-variant"
          }
        >
          <h2 id={"dispatch-title"} className={"font-headline text-headline-sm"}>
            {"Schedule Home-Service Visit"}
          </h2>
          <button
            type={"button"}
            onClick={(event) => document.getElementById("dispatch-van-modal").close()}
            aria-label={"Close dialog"}
            className={"p-1 rounded"}
          >
            <span className={"material-symbols-outlined text-[20px]"}>{"close"}</span>
          </button>
        </header>
        <form className={"px-gutter-xl py-gutter-lg flex flex-col gap-gutter-md"}>
          <label className={"flex flex-col gap-gutter-xs"}>
            <span className={"font-label text-label-lg"}>{"Customer Address"}</span>
            <input
              type={"text"}
              placeholder={"Street address & gate notes"}
              className={
                "w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md focus:border-light-primary dark:focus:border-dark-primary focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus:outline-none"
              }
            />
          </label>
          <label className={"flex flex-col gap-gutter-xs"}>
            <span className={"font-label text-label-lg"}>{"Assign Mobile Van"}</span>
            <select
              className={
                "w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md focus:border-light-primary dark:focus:border-dark-primary focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus:outline-none"
              }
            >
              <option>{"Van 01 · Maya Lin (Diagnostics & Battery)"}</option>
              <option>{"Van 02 · Devon Brooks (Mobile Detailing)"}</option>
              <option>{"Van 03 · Leo Vargas (Tyre & Express)"}</option>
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
            onClick={(event) => document.getElementById("dispatch-van-modal").close()}
            className={
              "px-gutter-lg py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-lg"
            }
          >
            {"Cancel"}
          </button>
          <button
            type={"button"}
            onClick={(event) => document.getElementById("dispatch-van-modal").close()}
            className={
              "px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg"
            }
          >
            {"Dispatch Van"}
          </button>
        </footer>
      </dialog>
      <MobileMenu route={route} />
    </>
  );
}
