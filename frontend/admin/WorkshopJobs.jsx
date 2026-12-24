import Live from "./Live";
import React from "react";
import { Sidebar, MobileMenu } from "./Navigation";
export default function WorkshopJobs({ route, dark, toggleTheme }) {
  function openJobDrawer(id, vehicle, customer, scope, tech, status, total) {
    document.getElementById("job-id").textContent = id;
    document.getElementById("job-drawer-title").textContent = vehicle;
    document.getElementById("job-customer").textContent = customer;
    document.getElementById("job-scope").textContent = scope;
    document.getElementById("job-tech").textContent = tech;
    document.getElementById("job-total").textContent = total;
    document.getElementById("job-drawer").showModal();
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
                  "lg:hidden inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container"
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
                  "inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant"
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
                  "relative inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant"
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
                    {"Workshop Jobs"}
                  </span>
                </nav>
                <div className={"flex flex-wrap items-baseline gap-gutter-md"}>
                  <h1
                    className={
                      "font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface"
                    }
                  >
                    {"Workshop Jobs Board"}
                  </h1>
                  <span
                    className={
                      "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }
                  >
                    {"26 active job cards across 6 workflow stages"}
                  </span>
                </div>
              </div>
              <div className={"flex flex-wrap items-center gap-gutter-sm"}>
                <button
                  type={"button"}
                  onClick={(event) => document.getElementById("new-job-modal").showModal()}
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
              aria-label={"Workshop job pipeline stages"}
              className={"grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-gutter-md items-start"}
            >
              <div
                className={
                  "rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container-low p-gutter-md flex flex-col gap-gutter-sm"
                }
              >
                <header className={"flex items-center justify-between pb-gutter-xs"}>
                  <h2
                    className={
                      "font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface"
                    }
                  >
                    {"Awaiting Approval"}
                  </h2>
                  <span
                    className={
                      "px-2 py-0.5 rounded-full bg-light-warning-container dark:bg-dark-warning-container text-light-on-warning-container dark:text-dark-on-warning-container font-mono text-mono-sm tabular-nums"
                    }
                  >
                    {"4"}
                  </span>
                </header>
                <button
                  type={"button"}
                  onClick={(event) =>
                    openJobDrawer(
                      "AF-4089",
                      "2019 Mercedes C300",
                      "Priya Nair",
                      "AC Compressor & R-1234yf",
                      "Bay 04 · Tariq Al-Mansoor",
                      "Awaiting Approval",
                      "$940",
                    )
                  }
                  className={
                    "text-left rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-gutter-md flex flex-col gap-gutter-xs hover:border-light-primary dark:hover:border-dark-primary transition-colors"
                  }
                >
                  <div className={"flex items-center justify-between"}>
                    <span className={"font-mono text-mono-sm text-light-primary dark:text-dark-primary"}>
                      {"AF-4089"}
                    </span>
                    <span className={"font-mono text-mono-sm tabular-nums"}>{"$940"}</span>
                  </div>
                  <p className={"font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"}>
                    {"2019 Mercedes C300"}
                  </p>
                  <p
                    className={
                      "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }
                  >
                    {"AC Compressor & Recharge"}
                  </p>
                  <div className={"pt-gutter-xs flex items-center justify-between"}>
                    <span
                      className={
                        "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      }
                    >
                      {"Bay 04 · Tariq"}
                    </span>
                    <span
                      className={
                        "px-1.5 py-0.5 rounded-sm bg-light-warning-container dark:bg-dark-warning-container text-light-on-warning-container dark:text-dark-on-warning-container font-label text-label-sm"
                      }
                    >
                      {"Estimate Sent"}
                    </span>
                  </div>
                </button>
                <button
                  type={"button"}
                  onClick={(event) =>
                    openJobDrawer(
                      "AF-4090",
                      "2021 Audi Q7",
                      "Marcus Vance",
                      "AGM Battery & OBD Scan",
                      "Home Van 01 · Maya Lin",
                      "Awaiting Approval",
                      "$680",
                    )
                  }
                  className={
                    "text-left rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-gutter-md flex flex-col gap-gutter-xs hover:border-light-primary dark:hover:border-dark-primary transition-colors"
                  }
                >
                  <div className={"flex items-center justify-between"}>
                    <span className={"font-mono text-mono-sm text-light-primary dark:text-dark-primary"}>
                      {"AF-4090"}
                    </span>
                    <span className={"font-mono text-mono-sm tabular-nums"}>{"$680"}</span>
                  </div>
                  <p className={"font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"}>
                    {"2021 Audi Q7"}
                  </p>
                  <p
                    className={
                      "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }
                  >
                    {"Electrical Diagnostics"}
                  </p>
                  <div className={"pt-gutter-xs flex items-center justify-between"}>
                    <span
                      className={
                        "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      }
                    >
                      {"Home Van 01 · Maya"}
                    </span>
                    <span
                      className={
                        "px-1.5 py-0.5 rounded-sm bg-light-warning-container dark:bg-dark-warning-container text-light-on-warning-container dark:text-dark-on-warning-container font-label text-label-sm"
                      }
                    >
                      {"Estimate Sent"}
                    </span>
                  </div>
                </button>
              </div>

              <div
                className={
                  "rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container-low p-gutter-md flex flex-col gap-gutter-sm"
                }
              >
                <header className={"flex items-center justify-between pb-gutter-xs"}>
                  <h2
                    className={
                      "font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface"
                    }
                  >
                    {"In Bay · Mechanical"}
                  </h2>
                  <span
                    className={
                      "font-mono text-mono-sm text-light-primary dark:text-dark-primary tabular-nums"
                    }
                  >
                    {"6"}
                  </span>
                </header>
                <button
                  type={"button"}
                  onClick={(event) =>
                    openJobDrawer(
                      "AF-4086",
                      "2020 BMW X5",
                      "David Okafor",
                      "Front & Rear Brake Pads & Rotors",
                      "Bay 02 · Carlos Mendez",
                      "In Progress",
                      "$1,120",
                    )
                  }
                  className={
                    "text-left rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-gutter-md flex flex-col gap-gutter-xs hover:border-light-primary dark:hover:border-dark-primary transition-colors"
                  }
                >
                  <div className={"flex items-center justify-between"}>
                    <span className={"font-mono text-mono-sm text-light-primary dark:text-dark-primary"}>
                      {"AF-4086"}
                    </span>
                    <span className={"font-mono text-mono-sm tabular-nums"}>{"$1,120"}</span>
                  </div>
                  <p className={"font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"}>
                    {"2020 BMW X5"}
                  </p>
                  <p
                    className={
                      "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }
                  >
                    {"Brake Pads & Rotors"}
                  </p>
                  <div className={"pt-gutter-xs flex items-center justify-between"}>
                    <span
                      className={
                        "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      }
                    >
                      {"Bay 02 · Carlos"}
                    </span>
                    <span
                      className={
                        "px-1.5 py-0.5 rounded-sm bg-light-info-container dark:bg-dark-info-container text-light-on-info-container dark:text-dark-on-info-container font-label text-label-sm"
                      }
                    >
                      {"In Progress"}
                    </span>
                  </div>
                </button>
                <button
                  type={"button"}
                  onClick={(event) =>
                    openJobDrawer(
                      "AF-4085",
                      "2021 VW Golf GTI",
                      "Daniel Kim",
                      "60k Major Service & Timing Check",
                      "Bay 01 · Carlos Mendez",
                      "In Progress",
                      "$1,180",
                    )
                  }
                  className={
                    "text-left rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-gutter-md flex flex-col gap-gutter-xs hover:border-light-primary dark:hover:border-dark-primary transition-colors"
                  }
                >
                  <div className={"flex items-center justify-between"}>
                    <span className={"font-mono text-mono-sm text-light-primary dark:text-dark-primary"}>
                      {"AF-4085"}
                    </span>
                    <span className={"font-mono text-mono-sm tabular-nums"}>{"$1,180"}</span>
                  </div>
                  <p className={"font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"}>
                    {"2021 VW Golf GTI"}
                  </p>
                  <p
                    className={
                      "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }
                  >
                    {"60k Major Service"}
                  </p>
                  <div className={"pt-gutter-xs flex items-center justify-between"}>
                    <span
                      className={
                        "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      }
                    >
                      {"Bay 01 · Carlos"}
                    </span>
                    <span
                      className={
                        "px-1.5 py-0.5 rounded-sm bg-light-info-container dark:bg-dark-info-container text-light-on-info-container dark:text-dark-on-info-container font-label text-label-sm"
                      }
                    >
                      {"In Progress"}
                    </span>
                  </div>
                </button>
              </div>

              <div
                className={
                  "rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container-low p-gutter-md flex flex-col gap-gutter-sm"
                }
              >
                <header className={"flex items-center justify-between pb-gutter-xs"}>
                  <h2
                    className={
                      "font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface"
                    }
                  >
                    {"Detailing & PPF"}
                  </h2>
                  <span
                    className={
                      "font-mono text-mono-sm text-light-secondary dark:text-dark-secondary tabular-nums"
                    }
                  >
                    {"4"}
                  </span>
                </header>
                <button
                  type={"button"}
                  onClick={(event) =>
                    openJobDrawer(
                      "AF-4092",
                      "2022 BMW M340i",
                      "Elena Rostova",
                      "XPEL Front PPF + Ceramic Topcoat",
                      "Studio A · Hannah Brooks",
                      "In Progress",
                      "$2,450",
                    )
                  }
                  className={
                    "text-left rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-gutter-md flex flex-col gap-gutter-xs hover:border-light-primary dark:hover:border-dark-primary transition-colors"
                  }
                >
                  <div className={"flex items-center justify-between"}>
                    <span className={"font-mono text-mono-sm text-light-primary dark:text-dark-primary"}>
                      {"AF-4092"}
                    </span>
                    <span className={"font-mono text-mono-sm tabular-nums"}>{"$2,450"}</span>
                  </div>
                  <p className={"font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"}>
                    {"2022 BMW M340i"}
                  </p>
                  <p
                    className={
                      "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }
                  >
                    {"XPEL Front PPF + Ceramic"}
                  </p>
                  <div className={"pt-gutter-xs flex items-center justify-between"}>
                    <span
                      className={
                        "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      }
                    >
                      {"Studio A · Hannah"}
                    </span>
                    <span
                      className={
                        "px-1.5 py-0.5 rounded-sm bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-label text-label-sm"
                      }
                    >
                      {"Curing"}
                    </span>
                  </div>
                </button>
                <button
                  type={"button"}
                  onClick={(event) =>
                    openJobDrawer(
                      "AF-4091",
                      "2021 Lexus RX350",
                      "Hannah Kim",
                      "Rear Quarter Denting & Pearl Respray",
                      "Booth 1 · Owen Gallagher",
                      "In Progress",
                      "$1,380",
                    )
                  }
                  className={
                    "text-left rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-gutter-md flex flex-col gap-gutter-xs hover:border-light-primary dark:hover:border-dark-primary transition-colors"
                  }
                >
                  <div className={"flex items-center justify-between"}>
                    <span className={"font-mono text-mono-sm text-light-primary dark:text-dark-primary"}>
                      {"AF-4091"}
                    </span>
                    <span className={"font-mono text-mono-sm tabular-nums"}>{"$1,380"}</span>
                  </div>
                  <p className={"font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"}>
                    {"2021 Lexus RX350"}
                  </p>
                  <p
                    className={
                      "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }
                  >
                    {"Denting & Respray"}
                  </p>
                  <div className={"pt-gutter-xs flex items-center justify-between"}>
                    <span
                      className={
                        "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      }
                    >
                      {"Booth 1 · Owen"}
                    </span>
                    <span
                      className={
                        "px-1.5 py-0.5 rounded-sm bg-light-info-container dark:bg-dark-info-container text-light-on-info-container dark:text-dark-on-info-container font-label text-label-sm"
                      }
                    >
                      {"Paint Booth"}
                    </span>
                  </div>
                </button>
              </div>

              <div
                className={
                  "rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container-low p-gutter-md flex flex-col gap-gutter-sm"
                }
              >
                <header className={"flex items-center justify-between pb-gutter-xs"}>
                  <h2
                    className={
                      "font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface"
                    }
                  >
                    {"Ready for Delivery"}
                  </h2>
                  <span
                    className={
                      "px-2 py-0.5 rounded-full bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container font-mono text-mono-sm tabular-nums"
                    }
                  >
                    {"6"}
                  </span>
                </header>
                <button
                  type={"button"}
                  onClick={(event) =>
                    openJobDrawer(
                      "AF-4082",
                      "2024 Porsche 911 Carrera",
                      "Sofia Chen",
                      "9H Ceramic Coating Final QC",
                      "Studio A · Hannah Brooks",
                      "Ready",
                      "$1,690",
                    )
                  }
                  className={
                    "text-left rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-gutter-md flex flex-col gap-gutter-xs hover:border-light-primary dark:hover:border-dark-primary transition-colors"
                  }
                >
                  <div className={"flex items-center justify-between"}>
                    <span className={"font-mono text-mono-sm text-light-primary dark:text-dark-primary"}>
                      {"AF-4082"}
                    </span>
                    <span className={"font-mono text-mono-sm tabular-nums"}>{"$1,690"}</span>
                  </div>
                  <p className={"font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"}>
                    {"2024 Porsche 911"}
                  </p>
                  <p
                    className={
                      "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }
                  >
                    {"9H Ceramic Coating"}
                  </p>
                  <div className={"pt-gutter-xs flex items-center justify-between"}>
                    <span
                      className={
                        "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      }
                    >
                      {"QC Passed"}
                    </span>
                    <span
                      className={
                        "px-1.5 py-0.5 rounded-sm bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container font-label text-label-sm"
                      }
                    >
                      {"Ready"}
                    </span>
                  </div>
                </button>
              </div>
            </section>
          </Live></main>
        </div>
      </div>

      <dialog
        id={"job-drawer"}
        aria-labelledby={"job-drawer-title"}
        className={
          "m-0 ml-auto h-full max-h-none w-full max-w-md border-l border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface p-0 shadow-xl backdrop:bg-light-scrim/50"
        }
      >
        <div className={"h-full flex flex-col justify-between"}>
          <div>
            <header
              className={
                "flex items-center justify-between px-gutter-xl py-gutter-lg border-b border-light-outline-variant dark:border-dark-outline-variant"
              }
            >
              <div>
                <span
                  id={"job-id"}
                  className={"font-mono text-mono-sm text-light-primary dark:text-dark-primary"}
                >
                  {"AF-4092"}
                </span>
                <h2 id={"job-drawer-title"} className={"font-headline text-headline-sm"}>
                  {"2022 BMW M340i"}
                </h2>
              </div>
              <button
                type={"button"}
                onClick={(event) => document.getElementById("job-drawer").close()}
                aria-label={"Close dialog"}
                className={"p-1 rounded"}
              >
                <span className={"material-symbols-outlined text-[20px]"}>{"close"}</span>
              </button>
            </header>
            <div className={"p-gutter-xl flex flex-col gap-gutter-md"}>
              <div>
                <span
                  className={
                    "font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                  }
                >
                  {"Customer"}
                </span>
                <p id={"job-customer"} className={"font-label text-label-lg"}>
                  {"Elena Rostova"}
                </p>
              </div>
              <div>
                <span
                  className={
                    "font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                  }
                >
                  {"Work Order Scope"}
                </span>
                <p id={"job-scope"} className={"font-body text-body-md"}>
                  {"XPEL Front PPF + Ceramic Topcoat"}
                </p>
              </div>
              <div
                className={
                  "grid grid-cols-2 gap-gutter-md rounded bg-light-surface-container-low dark:bg-dark-surface-container-high p-gutter-md"
                }
              >
                <div>
                  <span
                    className={
                      "font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }
                  >
                    {"Assigned Bay & Tech"}
                  </span>
                  <p id={"job-tech"} className={"font-body text-body-sm"}>
                    {"Studio A · Hannah Brooks"}
                  </p>
                </div>
                <div>
                  <span
                    className={
                      "font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }
                  >
                    {"Estimate Total"}
                  </span>
                  <p id={"job-total"} className={"font-mono text-mono-sm tabular-nums"}>
                    {"$2,450"}
                  </p>
                </div>
              </div>
            </div>
          </div>
          <footer
            className={
              "flex items-center justify-between gap-gutter-sm px-gutter-xl py-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high"
            }
          >
            <button
              type={"button"}
              onClick={(event) => document.getElementById("job-drawer").close()}
              className={
                "px-gutter-lg py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-lg"
              }
            >
              {"Send Invoice"}
            </button>
            <button
              type={"button"}
              onClick={(event) => document.getElementById("job-drawer").close()}
              className={
                "px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg"
              }
            >
              {"Advance Stage"}
            </button>
          </footer>
        </div>
      </dialog>

      <dialog
        id={"new-job-modal"}
        aria-labelledby={"new-job-title"}
        className={
          "rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface p-0 w-full max-w-lg shadow-xl backdrop:bg-light-scrim/50"
        }
      >
        <header
          className={
            "flex items-center justify-between px-gutter-xl py-gutter-lg border-b border-light-outline-variant dark:border-dark-outline-variant"
          }
        >
          <h2 id={"new-job-title"} className={"font-headline text-headline-sm"}>
            {"Create Workshop Job Card"}
          </h2>
          <button
            type={"button"}
            onClick={(event) => document.getElementById("new-job-modal").close()}
            aria-label={"Close dialog"}
            className={"p-1 rounded"}
          >
            <span className={"material-symbols-outlined text-[20px]"}>{"close"}</span>
          </button>
        </header>
        <form className={"px-gutter-xl py-gutter-lg flex flex-col gap-gutter-md"}>
          <label className={"flex flex-col gap-gutter-xs"}>
            <span className={"font-label text-label-lg"}>{"Vehicle Plate / VIN"}</span>
            <input
              type={"text"}
              placeholder={"e.g. CA 8492-KL"}
              className={
                "w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md focus:border-light-primary dark:focus:border-dark-primary focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus:outline-none"
              }
            />
          </label>
          <label className={"flex flex-col gap-gutter-xs"}>
            <span className={"font-label text-label-lg"}>{"Assigned Bay & Technician"}</span>
            <select
              className={
                "w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md focus:border-light-primary dark:focus:border-dark-primary focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus:outline-none"
              }
            >
              <option>{"Bay 01 · Carlos Mendez (Mechanical)"}</option>
              <option>{"Studio A · Hannah Brooks (Detailing & PPF)"}</option>
              <option>{"Bay 04 · Tariq Al-Mansoor (Electrical & AC)"}</option>
              <option>{"Booth 1 · Owen Gallagher (Body & Paint)"}</option>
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
            onClick={(event) => document.getElementById("new-job-modal").close()}
            className={
              "px-gutter-lg py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-lg"
            }
          >
            {"Cancel"}
          </button>
          <button
            type={"button"}
            onClick={(event) => document.getElementById("new-job-modal").close()}
            className={
              "px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg"
            }
          >
            {"Open Job Card"}
          </button>
        </footer>
      </dialog>
      <MobileMenu route={route} />
    </>
  );
}
