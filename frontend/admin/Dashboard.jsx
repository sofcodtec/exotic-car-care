import Live from "./Live";
import React from "react";
import { Sidebar, MobileMenu } from "./Navigation";
export default function Dashboard({ route, dark, toggleTheme }) {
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
                    "w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container pl-9 pr-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:bg-light-surface-container-lowest dark:focus:bg-dark-surface-container-lowest focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary focus:outline-none"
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
                        {"Critical Stock · Castrol 5W-30"}
                      </p>
                      <p className={"text-light-on-surface-variant dark:text-dark-on-surface-variant"}>
                        {"Only 4L remaining in main lubricant bay."}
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
                  <span>{"Operations"}</span>
                  <span className={"material-symbols-outlined text-[14px]"} aria-hidden={"true"}>
                    {"chevron_right"}
                  </span>
                  <span className={"text-light-on-surface dark:text-dark-on-surface font-medium"}>
                    {"Dashboard"}
                  </span>
                </nav>
                <div className={"flex flex-wrap items-baseline gap-gutter-md"}>
                  <h1
                    className={
                      "font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface"
                    }
                  >
                    {"Workshop Dashboard"}
                  </h1>
                  <span
                    className={
                      "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }
                  >
                    {"Tue, Dec 15 · Morning Shift"}
                  </span>
                </div>
              </div>

              <div className={"flex flex-wrap items-center gap-gutter-sm"}>
                <button
                  type={"button"}
                  onClick={(event) => document.getElementById("quick-booking-modal").showModal()}
                  className={
                    "inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change"
                  }
                >
                  <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
                    {"local_shipping"}
                  </span>
                  <span className={"font-label text-label-lg"}>{"Dispatch Pickup"}</span>
                </button>
                <button
                  type={"button"}
                  onClick={(event) => document.getElementById("quick-booking-modal").showModal()}
                  className={
                    "inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change"
                  }
                >
                  <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
                    {"calendar_add_on"}
                  </span>
                  <span className={"font-label text-label-lg"}>{"New Booking"}</span>
                </button>
                <button
                  type={"button"}
                  onClick={(event) => document.getElementById("quick-booking-modal").showModal()}
                  className={
                    "inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90 transition-colors duration-state-change"
                  }
                >
                  <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
                    {"add"}
                  </span>
                  <span className={"font-label text-label-lg"}>{"New Job Card"}</span>
                </button>
              </div>
            </section>

            <section
              aria-label={"Workshop key metrics"}
              className={
                "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-gutter-md items-stretch"
              }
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
                    {"Today's Revenue"}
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
                <div className={"flex flex-col gap-gutter-xs"}>
                  <span
                    className={
                      "font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums"
                    }
                  >
                    {"$8,420"}
                  </span>
                  <span
                    className={
                      "font-body text-body-sm text-light-success dark:text-dark-success tabular-nums"
                    }
                  >
                    {"+14.8% vs 30d avg"}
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
                    {"Active Jobs"}
                  </h2>
                  <span
                    className={
                      "material-symbols-outlined text-[18px] text-light-secondary dark:text-dark-secondary"
                    }
                    aria-hidden={"true"}
                  >
                    {"build_circle"}
                  </span>
                </header>
                <div className={"flex flex-col gap-gutter-xs"}>
                  <span
                    className={
                      "font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums"
                    }
                  >
                    {"18"}
                  </span>
                  <span
                    className={
                      "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }
                  >
                    {"8 in bay · 4 detailing"}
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
                    {"Today's Bookings"}
                  </h2>
                  <span
                    className={
                      "material-symbols-outlined text-[18px] text-light-tertiary dark:text-dark-tertiary"
                    }
                    aria-hidden={"true"}
                  >
                    {"event_available"}
                  </span>
                </header>
                <div className={"flex flex-col gap-gutter-xs"}>
                  <span
                    className={
                      "font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums"
                    }
                  >
                    {"14"}
                  </span>
                  <span
                    className={
                      "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }
                  >
                    {"3 home · 2 pickup"}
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
                    {"Vehicles in Shop"}
                  </h2>
                  <span
                    className={
                      "material-symbols-outlined text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }
                    aria-hidden={"true"}
                  >
                    {"directions_car"}
                  </span>
                </header>
                <div className={"flex flex-col gap-gutter-xs"}>
                  <span
                    className={
                      "font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums"
                    }
                  >
                    {"22"}
                  </span>
                  <span
                    className={
                      "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums"
                    }
                  >
                    {"92% bay utilization"}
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
                    {"Pending Approvals"}
                  </h2>
                  <span
                    className={
                      "material-symbols-outlined text-[18px] text-light-warning dark:text-dark-warning"
                    }
                    aria-hidden={"true"}
                  >
                    {"pending_actions"}
                  </span>
                </header>
                <div className={"flex flex-col gap-gutter-xs"}>
                  <span
                    className={
                      "font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums"
                    }
                  >
                    {"4"}
                  </span>
                  <span
                    className={
                      "font-body text-body-sm text-light-warning dark:text-dark-warning tabular-nums"
                    }
                  >
                    {"$3,190 est. awaiting"}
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
                    {"Ready for Delivery"}
                  </h2>
                  <span
                    className={
                      "material-symbols-outlined text-[18px] text-light-success dark:text-dark-success"
                    }
                    aria-hidden={"true"}
                  >
                    {"task_alt"}
                  </span>
                </header>
                <div className={"flex flex-col gap-gutter-xs"}>
                  <span
                    className={
                      "font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums"
                    }
                  >
                    {"6"}
                  </span>
                  <span className={"font-body text-body-sm text-light-success dark:text-dark-success"}>
                    {"2 scheduled drop-offs"}
                  </span>
                </div>
              </article>
            </section>

            <section className={"grid grid-cols-1 xl:grid-cols-12 gap-gutter-md items-stretch"}>
              <article
                className={
                  "xl:col-span-8 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-gutter-lg flex flex-col justify-between gap-gutter-md"
                }
              >
                <header
                  className={"flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-sm"}
                >
                  <div>
                    <h2
                      className={
                        "font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface"
                      }
                    >
                      {"Monthly Revenue"}
                    </h2>
                    <p
                      className={
                        "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums"
                      }
                    >
                      {"2026 YTD: $184,650 · +18.4% vs prior year"}
                    </p>
                  </div>
                  <div className={"flex items-center gap-gutter-md"}>
                    <div className={"flex items-center gap-gutter-xs"}>
                      <span className={"w-2.5 h-2.5 rounded-sm bg-light-primary dark:bg-dark-primary"} />
                      <span
                        className={
                          "font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                        }
                      >
                        {"Mechanical & AC"}
                      </span>
                    </div>
                    <div className={"flex items-center gap-gutter-xs"}>
                      <span className={"w-2.5 h-2.5 rounded-sm bg-light-secondary dark:bg-dark-secondary"} />
                      <span
                        className={
                          "font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                        }
                      >
                        {"Detailing, PPF & Body"}
                      </span>
                    </div>
                  </div>
                </header>

                <div className={"w-full pt-gutter-sm"}>
                  <div
                    className={
                      "grid grid-cols-12 gap-gutter-sm items-end h-52 border-b border-light-outline-variant dark:border-dark-outline-variant pb-gutter-sm"
                    }
                  >
                    <div className={"flex flex-col items-center gap-1 h-full justify-end"}>
                      <div
                        className={
                          "w-full max-w-[28px] flex flex-col justify-end rounded-t-sm overflow-hidden h-[52%]"
                        }
                      >
                        <div className={"bg-light-secondary dark:bg-dark-secondary h-[38%]"} />
                        <div className={"bg-light-primary dark:bg-dark-primary h-[62%]"} />
                      </div>
                    </div>

                    <div className={"flex flex-col items-center gap-1 h-full justify-end"}>
                      <div
                        className={
                          "w-full max-w-[28px] flex flex-col justify-end rounded-t-sm overflow-hidden h-[58%]"
                        }
                      >
                        <div className={"bg-light-secondary dark:bg-dark-secondary h-[40%]"} />
                        <div className={"bg-light-primary dark:bg-dark-primary h-[60%]"} />
                      </div>
                    </div>

                    <div className={"flex flex-col items-center gap-1 h-full justify-end"}>
                      <div
                        className={
                          "w-full max-w-[28px] flex flex-col justify-end rounded-t-sm overflow-hidden h-[66%]"
                        }
                      >
                        <div className={"bg-light-secondary dark:bg-dark-secondary h-[42%]"} />
                        <div className={"bg-light-primary dark:bg-dark-primary h-[58%]"} />
                      </div>
                    </div>

                    <div className={"flex flex-col items-center gap-1 h-full justify-end"}>
                      <div
                        className={
                          "w-full max-w-[28px] flex flex-col justify-end rounded-t-sm overflow-hidden h-[62%]"
                        }
                      >
                        <div className={"bg-light-secondary dark:bg-dark-secondary h-[36%]"} />
                        <div className={"bg-light-primary dark:bg-dark-primary h-[64%]"} />
                      </div>
                    </div>

                    <div className={"flex flex-col items-center gap-1 h-full justify-end"}>
                      <div
                        className={
                          "w-full max-w-[28px] flex flex-col justify-end rounded-t-sm overflow-hidden h-[74%]"
                        }
                      >
                        <div className={"bg-light-secondary dark:bg-dark-secondary h-[44%]"} />
                        <div className={"bg-light-primary dark:bg-dark-primary h-[56%]"} />
                      </div>
                    </div>

                    <div className={"flex flex-col items-center gap-1 h-full justify-end"}>
                      <div
                        className={
                          "w-full max-w-[28px] flex flex-col justify-end rounded-t-sm overflow-hidden h-[79%]"
                        }
                      >
                        <div className={"bg-light-secondary dark:bg-dark-secondary h-[46%]"} />
                        <div className={"bg-light-primary dark:bg-dark-primary h-[54%]"} />
                      </div>
                    </div>

                    <div className={"flex flex-col items-center gap-1 h-full justify-end"}>
                      <div
                        className={
                          "w-full max-w-[28px] flex flex-col justify-end rounded-t-sm overflow-hidden h-[84%]"
                        }
                      >
                        <div className={"bg-light-secondary dark:bg-dark-secondary h-[42%]"} />
                        <div className={"bg-light-primary dark:bg-dark-primary h-[58%]"} />
                      </div>
                    </div>

                    <div className={"flex flex-col items-center gap-1 h-full justify-end"}>
                      <div
                        className={
                          "w-full max-w-[28px] flex flex-col justify-end rounded-t-sm overflow-hidden h-[81%]"
                        }
                      >
                        <div className={"bg-light-secondary dark:bg-dark-secondary h-[40%]"} />
                        <div className={"bg-light-primary dark:bg-dark-primary h-[60%]"} />
                      </div>
                    </div>

                    <div className={"flex flex-col items-center gap-1 h-full justify-end"}>
                      <div
                        className={
                          "w-full max-w-[28px] flex flex-col justify-end rounded-t-sm overflow-hidden h-[76%]"
                        }
                      >
                        <div className={"bg-light-secondary dark:bg-dark-secondary h-[39%]"} />
                        <div className={"bg-light-primary dark:bg-dark-primary h-[61%]"} />
                      </div>
                    </div>

                    <div className={"flex flex-col items-center gap-1 h-full justify-end"}>
                      <div
                        className={
                          "w-full max-w-[28px] flex flex-col justify-end rounded-t-sm overflow-hidden h-[88%]"
                        }
                      >
                        <div className={"bg-light-secondary dark:bg-dark-secondary h-[45%]"} />
                        <div className={"bg-light-primary dark:bg-dark-primary h-[55%]"} />
                      </div>
                    </div>

                    <div className={"flex flex-col items-center gap-1 h-full justify-end"}>
                      <div
                        className={
                          "w-full max-w-[28px] flex flex-col justify-end rounded-t-sm overflow-hidden h-[92%]"
                        }
                      >
                        <div className={"bg-light-secondary dark:bg-dark-secondary h-[43%]"} />
                        <div className={"bg-light-primary dark:bg-dark-primary h-[57%]"} />
                      </div>
                    </div>

                    <div className={"flex flex-col items-center gap-1 h-full justify-end"}>
                      <div
                        className={
                          "w-full max-w-[28px] flex flex-col justify-end rounded-t-sm overflow-hidden h-[96%] ring-2 ring-light-primary dark:ring-dark-primary ring-offset-2 ring-offset-light-surface-container-lowest dark:ring-offset-dark-surface-container"
                        }
                      >
                        <div className={"bg-light-secondary dark:bg-dark-secondary h-[46%]"} />
                        <div className={"bg-light-primary dark:bg-dark-primary h-[54%]"} />
                      </div>
                    </div>
                  </div>
                  <div
                    className={
                      "grid grid-cols-12 gap-gutter-sm pt-gutter-sm text-center font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }
                  >
                    <span>{"Jan"}</span>
                    <span>{"Feb"}</span>
                    <span>{"Mar"}</span>
                    <span>{"Apr"}</span>
                    <span>{"May"}</span>
                    <span>{"Jun"}</span>
                    <span>{"Jul"}</span>
                    <span>{"Aug"}</span>
                    <span>{"Sep"}</span>
                    <span>{"Oct"}</span>
                    <span>{"Nov"}</span>
                    <span className={"text-light-primary dark:text-dark-primary font-semibold"}>{"Dec"}</span>
                  </div>
                </div>
              </article>

              <article
                className={
                  "xl:col-span-4 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-gutter-lg flex flex-col justify-between gap-gutter-md"
                }
              >
                <header className={"flex items-center justify-between gap-gutter-sm"}>
                  <div>
                    <h2
                      className={
                        "font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface"
                      }
                    >
                      {"Workshop Job Pipeline"}
                    </h2>
                    <p
                      className={
                        "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      }
                    >
                      {"26 vehicles across 6 stages"}
                    </p>
                  </div>
                  <a
                    href={"#workshop-jobs"}
                    className={
                      "font-label text-label-lg text-light-primary dark:text-dark-primary hover:underline"
                    }
                  >
                    {"Open Board"}
                  </a>
                </header>
                <div className={"flex flex-col gap-gutter-md"}>
                  <div className={"flex flex-col gap-1"}>
                    <div className={"flex items-center justify-between"}>
                      <span
                        className={"font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"}
                      >
                        {"Check-In & Diagnostics"}
                      </span>
                      <span
                        className={
                          "font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums"
                        }
                      >
                        {"4"}
                      </span>
                    </div>
                    <div
                      className={
                        "w-full h-2 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden"
                      }
                    >
                      <div
                        className={"h-full rounded-full bg-light-tertiary dark:bg-dark-tertiary w-[35%]"}
                      />
                    </div>
                  </div>
                  <div className={"flex flex-col gap-1"}>
                    <div className={"flex items-center justify-between"}>
                      <span
                        className={"font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"}
                      >
                        {"Awaiting Customer Approval"}
                      </span>
                      <span
                        className={
                          "font-mono text-mono-sm text-light-warning dark:text-dark-warning tabular-nums"
                        }
                      >
                        {"4"}
                      </span>
                    </div>
                    <div
                      className={
                        "w-full h-2 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden"
                      }
                    >
                      <div className={"h-full rounded-full bg-light-warning dark:bg-dark-warning w-[35%]"} />
                    </div>
                  </div>
                  <div className={"flex flex-col gap-1"}>
                    <div className={"flex items-center justify-between"}>
                      <span
                        className={"font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"}
                      >
                        {"In Bay · Mechanical & AC"}
                      </span>
                      <span
                        className={
                          "font-mono text-mono-sm text-light-primary dark:text-dark-primary tabular-nums"
                        }
                      >
                        {"6"}
                      </span>
                    </div>
                    <div
                      className={
                        "w-full h-2 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden"
                      }
                    >
                      <div className={"h-full rounded-full bg-light-primary dark:bg-dark-primary w-[60%]"} />
                    </div>
                  </div>
                  <div className={"flex flex-col gap-1"}>
                    <div className={"flex items-center justify-between"}>
                      <span
                        className={"font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"}
                      >
                        {"Detailing, Ceramic & PPF"}
                      </span>
                      <span
                        className={
                          "font-mono text-mono-sm text-light-secondary dark:text-dark-secondary tabular-nums"
                        }
                      >
                        {"4"}
                      </span>
                    </div>
                    <div
                      className={
                        "w-full h-2 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden"
                      }
                    >
                      <div
                        className={"h-full rounded-full bg-light-secondary dark:bg-dark-secondary w-[40%]"}
                      />
                    </div>
                  </div>
                  <div className={"flex flex-col gap-1"}>
                    <div className={"flex items-center justify-between"}>
                      <span
                        className={"font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"}
                      >
                        {"Quality Inspection"}
                      </span>
                      <span
                        className={
                          "font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums"
                        }
                      >
                        {"2"}
                      </span>
                    </div>
                    <div
                      className={
                        "w-full h-2 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden"
                      }
                    >
                      <div className={"h-full rounded-full bg-light-info dark:bg-dark-info w-[20%]"} />
                    </div>
                  </div>
                  <div className={"flex flex-col gap-1"}>
                    <div className={"flex items-center justify-between"}>
                      <span
                        className={"font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"}
                      >
                        {"Ready for Delivery"}
                      </span>
                      <span
                        className={
                          "font-mono text-mono-sm text-light-success dark:text-dark-success tabular-nums"
                        }
                      >
                        {"6"}
                      </span>
                    </div>
                    <div
                      className={
                        "w-full h-2 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden"
                      }
                    >
                      <div className={"h-full rounded-full bg-light-success dark:bg-dark-success w-[60%]"} />
                    </div>
                  </div>
                </div>
              </article>
            </section>

            <section className={"grid grid-cols-1 xl:grid-cols-12 gap-gutter-md items-stretch"}>
              <article
                className={
                  "xl:col-span-7 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container flex flex-col"
                }
              >
                <header
                  className={
                    "px-gutter-lg py-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-sm"
                  }
                >
                  <div>
                    <h2
                      className={
                        "font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface"
                      }
                    >
                      {"Recent Bookings"}
                    </h2>
                    <p
                      className={
                        "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      }
                    >
                      {"Latest service intakes across workshop, home, and pickup"}
                    </p>
                  </div>
                  <a
                    href={"#bookings"}
                    className={
                      "font-label text-label-lg text-light-primary dark:text-dark-primary hover:underline"
                    }
                  >
                    {"View All"}
                  </a>
                </header>
                <div className={"w-full overflow-x-auto flex-1"}>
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
                          <span>{"ID"}</span>
                        </th>
                        <th
                          scope={"col"}
                          className={
                            "px-gutter-lg py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                          }
                        >
                          <span>{"Customer & Vehicle"}</span>
                        </th>
                        <th
                          scope={"col"}
                          className={
                            "px-gutter-lg py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                          }
                        >
                          <span>{"Service"}</span>
                        </th>
                        <th
                          scope={"col"}
                          className={
                            "px-gutter-lg py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                          }
                        >
                          <span>{"Status"}</span>
                        </th>
                        <th
                          scope={"col"}
                          className={
                            "px-gutter-lg py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase text-right"
                          }
                        >
                          <span>{"Estimate"}</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody
                      className={"divide-y divide-light-outline-variant dark:divide-dark-outline-variant"}
                    >
                      <tr
                        className={
                          "hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change"
                        }
                      >
                        <td
                          className={
                            "px-gutter-lg py-gutter-sm font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap"
                          }
                        >
                          <span>{"BK-9041"}</span>
                        </td>
                        <td className={"px-gutter-lg py-gutter-sm"}>
                          <div
                            className={
                              "font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                            }
                          >
                            {"Elena Rostova"}
                          </div>
                          <div
                            className={
                              "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                            }
                          >
                            {"2022 BMW M340i · CA 8492-KL"}
                          </div>
                        </td>
                        <td
                          className={
                            "px-gutter-lg py-gutter-sm font-body text-body-sm text-light-on-surface dark:text-dark-on-surface"
                          }
                        >
                          <span>{"PPF Front + Ceramic"}</span>
                        </td>
                        <td className={"px-gutter-lg py-gutter-sm whitespace-nowrap"}>
                          <span
                            role={"status"}
                            className={
                              "inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-info-container dark:bg-dark-info-container text-light-on-info-container dark:text-dark-on-info-container"
                            }
                          >
                            <span className={"w-1.5 h-1.5 rounded-full bg-light-info dark:bg-dark-info"} />
                            <span className={"font-label text-label-sm"}>{"In Progress"}</span>
                          </span>
                        </td>
                        <td
                          className={
                            "px-gutter-lg py-gutter-sm font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface text-right tabular-nums whitespace-nowrap"
                          }
                        >
                          <span>{"$2,450"}</span>
                        </td>
                      </tr>
                      <tr
                        className={
                          "hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change"
                        }
                      >
                        <td
                          className={
                            "px-gutter-lg py-gutter-sm font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap"
                          }
                        >
                          <span>{"BK-9040"}</span>
                        </td>
                        <td className={"px-gutter-lg py-gutter-sm"}>
                          <div
                            className={
                              "font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                            }
                          >
                            {"Marcus Vance"}
                          </div>
                          <div
                            className={
                              "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                            }
                          >
                            {"2021 Audi Q7 · Home Service"}
                          </div>
                        </td>
                        <td
                          className={
                            "px-gutter-lg py-gutter-sm font-body text-body-sm text-light-on-surface dark:text-dark-on-surface"
                          }
                        >
                          <span>{"Electrical Diagnostics"}</span>
                        </td>
                        <td className={"px-gutter-lg py-gutter-sm whitespace-nowrap"}>
                          <span
                            role={"status"}
                            className={
                              "inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-warning-container dark:bg-dark-warning-container text-light-on-warning-container dark:text-dark-on-warning-container"
                            }
                          >
                            <span
                              className={"w-1.5 h-1.5 rounded-full bg-light-warning dark:bg-dark-warning"}
                            />
                            <span className={"font-label text-label-sm"}>{"Awaiting Approval"}</span>
                          </span>
                        </td>
                        <td
                          className={
                            "px-gutter-lg py-gutter-sm font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface text-right tabular-nums whitespace-nowrap"
                          }
                        >
                          <span>{"$680"}</span>
                        </td>
                      </tr>
                      <tr
                        className={
                          "hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change"
                        }
                      >
                        <td
                          className={
                            "px-gutter-lg py-gutter-sm font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap"
                          }
                        >
                          <span>{"BK-9039"}</span>
                        </td>
                        <td className={"px-gutter-lg py-gutter-sm"}>
                          <div
                            className={
                              "font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                            }
                          >
                            {"Sofia Chen"}
                          </div>
                          <div
                            className={
                              "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                            }
                          >
                            {"2024 Porsche 911 · Pickup"}
                          </div>
                        </td>
                        <td
                          className={
                            "px-gutter-lg py-gutter-sm font-body text-body-sm text-light-on-surface dark:text-dark-on-surface"
                          }
                        >
                          <span>{"9H Ceramic Coating"}</span>
                        </td>
                        <td className={"px-gutter-lg py-gutter-sm whitespace-nowrap"}>
                          <span
                            role={"status"}
                            className={
                              "inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container"
                            }
                          >
                            <span
                              className={"w-1.5 h-1.5 rounded-full bg-light-success dark:bg-dark-success"}
                            />
                            <span className={"font-label text-label-sm"}>{"Ready"}</span>
                          </span>
                        </td>
                        <td
                          className={
                            "px-gutter-lg py-gutter-sm font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface text-right tabular-nums whitespace-nowrap"
                          }
                        >
                          <span>{"$1,690"}</span>
                        </td>
                      </tr>
                      <tr
                        className={
                          "hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change"
                        }
                      >
                        <td
                          className={
                            "px-gutter-lg py-gutter-sm font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap"
                          }
                        >
                          <span>{"BK-9038"}</span>
                        </td>
                        <td className={"px-gutter-lg py-gutter-sm"}>
                          <div
                            className={
                              "font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                            }
                          >
                            {"David Okafor"}
                          </div>
                          <div
                            className={
                              "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                            }
                          >
                            {"2020 BMW X5 · TX 419-BWP"}
                          </div>
                        </td>
                        <td
                          className={
                            "px-gutter-lg py-gutter-sm font-body text-body-sm text-light-on-surface dark:text-dark-on-surface"
                          }
                        >
                          <span>{"Brake Pads & Rotors"}</span>
                        </td>
                        <td className={"px-gutter-lg py-gutter-sm whitespace-nowrap"}>
                          <span
                            role={"status"}
                            className={
                              "inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-info-container dark:bg-dark-info-container text-light-on-info-container dark:text-dark-on-info-container"
                            }
                          >
                            <span className={"w-1.5 h-1.5 rounded-full bg-light-info dark:bg-dark-info"} />
                            <span className={"font-label text-label-sm"}>{"In Bay 02"}</span>
                          </span>
                        </td>
                        <td
                          className={
                            "px-gutter-lg py-gutter-sm font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface text-right tabular-nums whitespace-nowrap"
                          }
                        >
                          <span>{"$1,120"}</span>
                        </td>
                      </tr>
                      <tr
                        className={
                          "hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change"
                        }
                      >
                        <td
                          className={
                            "px-gutter-lg py-gutter-sm font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap"
                          }
                        >
                          <span>{"BK-9037"}</span>
                        </td>
                        <td className={"px-gutter-lg py-gutter-sm"}>
                          <div
                            className={
                              "font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                            }
                          >
                            {"Priya Nair"}
                          </div>
                          <div
                            className={
                              "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                            }
                          >
                            {"2019 Mercedes C300 · CA 772-RMN"}
                          </div>
                        </td>
                        <td
                          className={
                            "px-gutter-lg py-gutter-sm font-body text-body-sm text-light-on-surface dark:text-dark-on-surface"
                          }
                        >
                          <span>{"AC Compressor & Recharge"}</span>
                        </td>
                        <td className={"px-gutter-lg py-gutter-sm whitespace-nowrap"}>
                          <span
                            role={"status"}
                            className={
                              "inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-warning-container dark:bg-dark-warning-container text-light-on-warning-container dark:text-dark-on-warning-container"
                            }
                          >
                            <span
                              className={"w-1.5 h-1.5 rounded-full bg-light-warning dark:bg-dark-warning"}
                            />
                            <span className={"font-label text-label-sm"}>{"Awaiting Approval"}</span>
                          </span>
                        </td>
                        <td
                          className={
                            "px-gutter-lg py-gutter-sm font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface text-right tabular-nums whitespace-nowrap"
                          }
                        >
                          <span>{"$940"}</span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </article>

              <article
                className={
                  "xl:col-span-5 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-gutter-lg flex flex-col gap-gutter-md"
                }
              >
                <header className={"flex items-center justify-between gap-gutter-sm"}>
                  <div>
                    <h2
                      className={
                        "font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface"
                      }
                    >
                      {"Upcoming Appointments"}
                    </h2>
                    <p
                      className={
                        "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      }
                    >
                      {"Next arrivals, home-service vans & pickups today"}
                    </p>
                  </div>
                  <a
                    href={"#bookings"}
                    className={
                      "font-label text-label-lg text-light-primary dark:text-dark-primary hover:underline"
                    }
                  >
                    {"Schedule"}
                  </a>
                </header>
                <div
                  className={
                    "flex flex-col divide-y divide-light-outline-variant dark:divide-dark-outline-variant"
                  }
                >
                  <div className={"py-gutter-sm flex items-start justify-between gap-gutter-md"}>
                    <div className={"flex items-start gap-gutter-md"}>
                      <span
                        className={
                          "font-mono text-mono-sm text-light-primary dark:text-dark-primary tabular-nums shrink-0 pt-0.5"
                        }
                      >
                        {"11:30 AM"}
                      </span>
                      <div>
                        <p
                          className={
                            "font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                          }
                        >
                          {"Home Service · Battery & OBD Scan"}
                        </p>
                        <p
                          className={
                            "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          }
                        >
                          {"Marcus Vance · 2021 Audi Q7 · Van 01"}
                        </p>
                      </div>
                    </div>
                    <span
                      className={
                        "font-label text-label-sm text-light-secondary dark:text-dark-secondary shrink-0"
                      }
                    >
                      {"En Route"}
                    </span>
                  </div>
                  <div className={"py-gutter-sm flex items-start justify-between gap-gutter-md"}>
                    <div className={"flex items-start gap-gutter-md"}>
                      <span
                        className={
                          "font-mono text-mono-sm text-light-primary dark:text-dark-primary tabular-nums shrink-0 pt-0.5"
                        }
                      >
                        {"12:15 PM"}
                      </span>
                      <div>
                        <p
                          className={
                            "font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                          }
                        >
                          {"Vehicle Pickup · Full Detail & Wash"}
                        </p>
                        <p
                          className={
                            "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          }
                        >
                          {"Nadia Patel · 2023 Range Rover Sport"}
                        </p>
                      </div>
                    </div>
                    <span
                      className={
                        "font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                      }
                    >
                      {"Driver Assigned"}
                    </span>
                  </div>
                  <div className={"py-gutter-sm flex items-start justify-between gap-gutter-md"}>
                    <div className={"flex items-start gap-gutter-md"}>
                      <span
                        className={
                          "font-mono text-mono-sm text-light-primary dark:text-dark-primary tabular-nums shrink-0 pt-0.5"
                        }
                      >
                        {"01:00 PM"}
                      </span>
                      <div>
                        <p
                          className={
                            "font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                          }
                        >
                          {"Tyre Swap & 4-Wheel Alignment"}
                        </p>
                        <p
                          className={
                            "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          }
                        >
                          {"Liam Gallagher · 2022 Tesla Model 3 · Bay 05"}
                        </p>
                      </div>
                    </div>
                    <span
                      className={
                        "font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                      }
                    >
                      {"Confirmed"}
                    </span>
                  </div>
                  <div className={"py-gutter-sm flex items-start justify-between gap-gutter-md"}>
                    <div className={"flex items-start gap-gutter-md"}>
                      <span
                        className={
                          "font-mono text-mono-sm text-light-primary dark:text-dark-primary tabular-nums shrink-0 pt-0.5"
                        }
                      >
                        {"02:30 PM"}
                      </span>
                      <div>
                        <p
                          className={
                            "font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                          }
                        >
                          {"Denting & Bumper Respray Estimate"}
                        </p>
                        <p
                          className={
                            "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          }
                        >
                          {"Hannah Kim · 2021 Lexus RX350 · Booth 1"}
                        </p>
                      </div>
                    </div>
                    <span
                      className={
                        "font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                      }
                    >
                      {"Confirmed"}
                    </span>
                  </div>
                </div>
              </article>
            </section>

            <section className={"grid grid-cols-1 xl:grid-cols-12 gap-gutter-md items-stretch"}>
              <article
                className={
                  "xl:col-span-6 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-gutter-lg flex flex-col gap-gutter-md"
                }
              >
                <header className={"flex items-center justify-between gap-gutter-sm"}>
                  <div>
                    <h2
                      className={
                        "font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface"
                      }
                    >
                      {"Staff Workload"}
                    </h2>
                    <p
                      className={
                        "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      }
                    >
                      {"Technician bay utilization & active assignments"}
                    </p>
                  </div>
                  <a
                    href={"#employees"}
                    className={
                      "font-label text-label-lg text-light-primary dark:text-dark-primary hover:underline"
                    }
                  >
                    {"Manage Roster"}
                  </a>
                </header>
                <div className={"flex flex-col gap-gutter-md"}>
                  <div className={"flex flex-col gap-1"}>
                    <div className={"flex items-center justify-between gap-gutter-sm"}>
                      <div className={"flex items-center gap-gutter-sm"}>
                        <span
                          className={
                            "font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                          }
                        >
                          {"Carlos Mendez"}
                        </span>
                        <span
                          className={
                            "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          }
                        >
                          {"Lead Mechanic · Bay 01–02"}
                        </span>
                      </div>
                      <span
                        className={
                          "font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums"
                        }
                      >
                        {"3 jobs · 92%"}
                      </span>
                    </div>
                    <div
                      className={
                        "w-full h-2 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden"
                      }
                    >
                      <div className={"h-full rounded-full bg-light-primary dark:bg-dark-primary w-[92%]"} />
                    </div>
                  </div>
                  <div className={"flex flex-col gap-1"}>
                    <div className={"flex items-center justify-between gap-gutter-sm"}>
                      <div className={"flex items-center gap-gutter-sm"}>
                        <span
                          className={
                            "font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                          }
                        >
                          {"Hannah Brooks"}
                        </span>
                        <span
                          className={
                            "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          }
                        >
                          {"Detailing & PPF · Studio A"}
                        </span>
                      </div>
                      <span
                        className={
                          "font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums"
                        }
                      >
                        {"2 jobs · 88%"}
                      </span>
                    </div>
                    <div
                      className={
                        "w-full h-2 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden"
                      }
                    >
                      <div
                        className={"h-full rounded-full bg-light-secondary dark:bg-dark-secondary w-[88%]"}
                      />
                    </div>
                  </div>
                  <div className={"flex flex-col gap-1"}>
                    <div className={"flex items-center justify-between gap-gutter-sm"}>
                      <div className={"flex items-center gap-gutter-sm"}>
                        <span
                          className={
                            "font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                          }
                        >
                          {"Tariq Al-Mansoor"}
                        </span>
                        <span
                          className={
                            "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          }
                        >
                          {"Electrical & AC · Bay 04"}
                        </span>
                      </div>
                      <span
                        className={
                          "font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums"
                        }
                      >
                        {"2 jobs · 75%"}
                      </span>
                    </div>
                    <div
                      className={
                        "w-full h-2 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden"
                      }
                    >
                      <div
                        className={"h-full rounded-full bg-light-secondary dark:bg-dark-secondary w-[75%]"}
                      />
                    </div>
                  </div>
                  <div className={"flex flex-col gap-1"}>
                    <div className={"flex items-center justify-between gap-gutter-sm"}>
                      <div className={"flex items-center gap-gutter-sm"}>
                        <span
                          className={
                            "font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                          }
                        >
                          {"Owen Gallagher"}
                        </span>
                        <span
                          className={
                            "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          }
                        >
                          {"Body & Paint · Booth 1"}
                        </span>
                      </div>
                      <span
                        className={
                          "font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums"
                        }
                      >
                        {"2 jobs · 82%"}
                      </span>
                    </div>
                    <div
                      className={
                        "w-full h-2 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden"
                      }
                    >
                      <div className={"h-full rounded-full bg-light-primary dark:bg-dark-primary w-[82%]"} />
                    </div>
                  </div>
                </div>
              </article>

              <article
                className={
                  "xl:col-span-6 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-gutter-lg flex flex-col gap-gutter-md"
                }
              >
                <header className={"flex items-center justify-between gap-gutter-sm"}>
                  <div>
                    <h2
                      className={
                        "font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface"
                      }
                    >
                      {"Low Inventory Alerts"}
                    </h2>
                    <p
                      className={
                        "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      }
                    >
                      {"4 workshop parts & consumables below reorder point"}
                    </p>
                  </div>
                  <a
                    href={"#inventory"}
                    className={
                      "font-label text-label-lg text-light-primary dark:text-dark-primary hover:underline"
                    }
                  >
                    {"Create PO"}
                  </a>
                </header>
                <div
                  className={
                    "flex flex-col divide-y divide-light-outline-variant dark:divide-dark-outline-variant"
                  }
                >
                  <div className={"py-gutter-sm flex items-center justify-between gap-gutter-md"}>
                    <div className={"min-w-0"}>
                      <div className={"flex items-center gap-gutter-sm"}>
                        <span
                          className={
                            "font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                          }
                        >
                          {"Castrol EDGE 5W-30 Synthetic"}
                        </span>
                        <span
                          className={
                            "font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          }
                        >
                          {"OIL-5W30"}
                        </span>
                      </div>
                      <p
                        className={
                          "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums"
                        }
                      >
                        {"4 L remaining · Reorder min: 20 L"}
                      </p>
                    </div>
                    <span
                      role={"status"}
                      className={
                        "inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container shrink-0"
                      }
                    >
                      <span className={"w-1.5 h-1.5 rounded-full bg-light-error dark:bg-dark-error"} />
                      <span className={"font-label text-label-sm"}>{"Critical Low"}</span>
                    </span>
                  </div>
                  <div className={"py-gutter-sm flex items-center justify-between gap-gutter-md"}>
                    <div className={"min-w-0"}>
                      <div className={"flex items-center gap-gutter-sm"}>
                        <span
                          className={
                            "font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                          }
                        >
                          {'XPEL Ultimate Plus PPF 60"'}
                        </span>
                        <span
                          className={
                            "font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          }
                        >
                          {"PPF-XPEL"}
                        </span>
                      </div>
                      <p
                        className={
                          "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums"
                        }
                      >
                        {"1.5 rolls remaining · Reorder min: 4 rolls"}
                      </p>
                    </div>
                    <span
                      role={"status"}
                      className={
                        "inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container shrink-0"
                      }
                    >
                      <span className={"w-1.5 h-1.5 rounded-full bg-light-error dark:bg-dark-error"} />
                      <span className={"font-label text-label-sm"}>{"Critical Low"}</span>
                    </span>
                  </div>
                  <div className={"py-gutter-sm flex items-center justify-between gap-gutter-md"}>
                    <div className={"min-w-0"}>
                      <div className={"flex items-center gap-gutter-sm"}>
                        <span
                          className={
                            "font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                          }
                        >
                          {"Bosch QuietCast Front Brake Pads"}
                        </span>
                        <span
                          className={
                            "font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          }
                        >
                          {"BRK-F22"}
                        </span>
                      </div>
                      <p
                        className={
                          "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums"
                        }
                      >
                        {"3 sets remaining · Reorder min: 8 sets"}
                      </p>
                    </div>
                    <span
                      role={"status"}
                      className={
                        "inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-warning-container dark:bg-dark-warning-container text-light-on-warning-container dark:text-dark-on-warning-container shrink-0"
                      }
                    >
                      <span className={"w-1.5 h-1.5 rounded-full bg-light-warning dark:bg-dark-warning"} />
                      <span className={"font-label text-label-sm"}>{"Low Stock"}</span>
                    </span>
                  </div>
                  <div className={"py-gutter-sm flex items-center justify-between gap-gutter-md"}>
                    <div className={"min-w-0"}>
                      <div className={"flex items-center gap-gutter-sm"}>
                        <span
                          className={
                            "font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                          }
                        >
                          {"R-1234yf AC Refrigerant 10lb"}
                        </span>
                        <span
                          className={
                            "font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          }
                        >
                          {"AC-1234"}
                        </span>
                      </div>
                      <p
                        className={
                          "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums"
                        }
                      >
                        {"2 cylinders remaining · Reorder min: 5"}
                      </p>
                    </div>
                    <span
                      role={"status"}
                      className={
                        "inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-warning-container dark:bg-dark-warning-container text-light-on-warning-container dark:text-dark-on-warning-container shrink-0"
                      }
                    >
                      <span className={"w-1.5 h-1.5 rounded-full bg-light-warning dark:bg-dark-warning"} />
                      <span className={"font-label text-label-sm"}>{"Low Stock"}</span>
                    </span>
                  </div>
                </div>
              </article>
            </section>
          </Live></main>
        </div>
      </div>

      <dialog
        id={"quick-booking-modal"}
        aria-labelledby={"quick-booking-title"}
        aria-describedby={"quick-booking-desc"}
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
            <h2 id={"quick-booking-title"} className={"font-headline text-headline-sm"}>
              {"New Workshop Entry"}
            </h2>
            <p
              id={"quick-booking-desc"}
              className={
                "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
              }
            >
              {"Create a booking, job card, or vehicle pickup dispatch."}
            </p>
          </div>
          <button
            type={"button"}
            onClick={(event) => document.getElementById("quick-booking-modal").close()}
            aria-label={"Close dialog"}
            className={
              "p-1 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high"
            }
          >
            <span className={"material-symbols-outlined text-[20px]"}>{"close"}</span>
          </button>
        </header>
        <form className={"px-gutter-xl py-gutter-lg flex flex-col gap-gutter-md"}>
          <label className={"flex flex-col gap-gutter-xs"}>
            <span className={"font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"}>
              {"Vehicle Plate / VIN"}
            </span>
            <input
              type={"text"}
              placeholder={"e.g. CA 8492-KL"}
              className={
                "w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary dark:focus:border-dark-primary focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus:outline-none"
              }
            />
          </label>
          <label className={"flex flex-col gap-gutter-xs"}>
            <span className={"font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"}>
              {"Service Category"}
            </span>
            <select
              className={
                "w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary dark:focus:border-dark-primary focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus:outline-none"
              }
            >
              <option>{"Mechanical Repair & Maintenance"}</option>
              <option>{"Detailing, Ceramic Coating & PPF"}</option>
              <option>{"Tyre & Wheel Alignment"}</option>
              <option>{"AC Repair & Electrical Diagnostics"}</option>
              <option>{"Denting & Painting"}</option>
              <option>{"Home-Service Visit"}</option>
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
            onClick={(event) => document.getElementById("quick-booking-modal").close()}
            className={
              "px-gutter-lg py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-label text-label-lg"
            }
          >
            <span>{"Cancel"}</span>
          </button>
          <button
            type={"button"}
            onClick={(event) => document.getElementById("quick-booking-modal").close()}
            className={
              "px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg"
            }
          >
            <span>{"Create Entry"}</span>
          </button>
        </footer>
      </dialog>

      <MobileMenu route={route} />
    </>
  );
}
