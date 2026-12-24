import Live from "./Live";
import React from "react";
import { Sidebar, MobileMenu } from "./Navigation";
export default function Settings({ route, dark, toggleTheme }) {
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
                    {"Settings"}
                  </span>
                </nav>
                <div className={"flex flex-wrap items-baseline gap-gutter-md"}>
                  <h1 className={"font-headline text-headline-lg"}>{"Workshop Settings"}</h1>
                  <span
                    className={
                      "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }
                  >
                    {"Exotic Car Care · Single-workshop configuration"}
                  </span>
                </div>
              </div>
              <button
                type={"button"}
                className={
                  "inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-90"
                }
              >
                <span>{"Save Changes"}</span>
              </button>
            </section>
            <section className={"grid grid-cols-1 lg:grid-cols-2 gap-gutter-md"}>
              <article
                className={
                  "rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-gutter-lg flex flex-col gap-gutter-md"
                }
              >
                <h2 className={"font-headline text-headline-sm"}>{"Workshop Profile & Bays"}</h2>
                <label className={"flex flex-col gap-gutter-xs"}>
                  <span className={"font-label text-label-lg"}>{"Workshop Name"}</span>
                  <input
                    type={"text"}
                    defaultValue={"Exotic Car Care"}
                    className={
                      "w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high px-gutter-md py-gutter-sm font-body text-body-md focus:border-light-primary dark:focus:border-dark-primary focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus:outline-none"
                    }
                  />
                </label>
                <div className={"grid grid-cols-2 gap-gutter-md"}>
                  <label className={"flex flex-col gap-gutter-xs"}>
                    <span className={"font-label text-label-lg"}>{"Active Bays"}</span>
                    <input
                      type={"number"}
                      defaultValue={"8"}
                      className={
                        "w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high px-gutter-md py-gutter-sm font-mono text-mono-sm focus:border-light-primary dark:focus:border-dark-primary focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus:outline-none"
                      }
                    />
                  </label>
                  <label className={"flex flex-col gap-gutter-xs"}>
                    <span className={"font-label text-label-lg"}>{"Job Card Prefix"}</span>
                    <input
                      type={"text"}
                      defaultValue={"AF-"}
                      className={
                        "w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high px-gutter-md py-gutter-sm font-mono text-mono-sm focus:border-light-primary dark:focus:border-dark-primary focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus:outline-none"
                      }
                    />
                  </label>
                </div>
              </article>
              <article
                className={
                  "rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-gutter-lg flex flex-col gap-gutter-md"
                }
              >
                <h2 className={"font-headline text-headline-sm"}>{"Automation & Appearance"}</h2>
                <div
                  className={
                    "flex items-center justify-between py-gutter-xs border-b border-light-outline-variant dark:border-dark-outline-variant"
                  }
                >
                  <div>
                    <p className={"font-label text-label-lg"}>{"SMS Estimate Approvals"}</p>
                    <p
                      className={
                        "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      }
                    >
                      {"Send customer approval links automatically"}
                    </p>
                  </div>
                  <input
                    type={"checkbox"}
                    defaultChecked={true}
                    className={
                      "rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
                    }
                  />
                </div>
                <div
                  className={
                    "flex items-center justify-between py-gutter-xs border-b border-light-outline-variant dark:border-dark-outline-variant"
                  }
                >
                  <div>
                    <p className={"font-label text-label-lg"}>{"Low Inventory Alerts"}</p>
                    <p
                      className={
                        "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      }
                    >
                      {"Notify manager when stock drops below threshold"}
                    </p>
                  </div>
                  <input
                    type={"checkbox"}
                    defaultChecked={true}
                    className={
                      "rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
                    }
                  />
                </div>
                <div className={"flex items-center justify-between pt-gutter-xs"}>
                  <div>
                    <p className={"font-label text-label-lg"}>{"Interface Theme"}</p>
                    <p
                      className={
                        "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      }
                    >
                      {"Switch between Limestone Light and Carbon Dark"}
                    </p>
                  </div>
                  <button
                    type={"button"}
                    onClick={(event) => toggleTheme()}
                    className={
                      "px-gutter-md py-gutter-xs rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-lg"
                    }
                  >
                    {"Toggle Theme"}
                  </button>
                </div>
              </article>
            </section>
          </Live></main>
        </div>
      </div>
      <MobileMenu route={route} />
    </>
  );
}
