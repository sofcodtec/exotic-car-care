import Live from "./Live";
import React from "react";
import { Sidebar, MobileMenu } from "./Navigation";
export default function Bookings({ route, dark, toggleTheme }) {
  function switchView(mode) {
    const calTab = document.getElementById("tab-calendar");
    const listTab = document.getElementById("tab-list");
    const calPanel = document.getElementById("panel-calendar");
    const listPanel = document.getElementById("panel-list");

    if (mode === "calendar") {
      calPanel.removeAttribute("hidden");
      listPanel.setAttribute("hidden", "");
      calTab.setAttribute("aria-selected", "true");
      listTab.setAttribute("aria-selected", "false");
      calTab.classList.add(
        "bg-light-surface-container-lowest",
        "dark:bg-dark-surface-container",
        "text-light-on-surface",
        "dark:text-dark-on-surface",
        "shadow-sm",
      );
      listTab.classList.remove(
        "bg-light-surface-container-lowest",
        "dark:bg-dark-surface-container",
        "text-light-on-surface",
        "dark:text-dark-on-surface",
        "shadow-sm",
      );
    } else {
      listPanel.removeAttribute("hidden");
      calPanel.setAttribute("hidden", "");
      listTab.setAttribute("aria-selected", "true");
      calTab.setAttribute("aria-selected", "false");
      listTab.classList.add(
        "bg-light-surface-container-lowest",
        "dark:bg-dark-surface-container",
        "text-light-on-surface",
        "dark:text-dark-on-surface",
        "shadow-sm",
      );
      calTab.classList.remove(
        "bg-light-surface-container-lowest",
        "dark:bg-dark-surface-container",
        "text-light-on-surface",
        "dark:text-dark-on-surface",
        "shadow-sm",
      );
    }
  }

  function filterChannel(channel, btn) {
    document.querySelectorAll(".channel-chip").forEach((el) => {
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

    document.querySelectorAll(".booking-row").forEach((row) => {
      if (channel === "all" || row.dataset.channel === channel) {
        row.removeAttribute("hidden");
      } else {
        row.setAttribute("hidden", "");
      }
    });
  }

  function openBookingDetail(id, customer, service, time, resource, status, estimate) {
    document.getElementById("drawer-booking-id").textContent = id;
    document.getElementById("drawer-customer").textContent = customer;
    document.getElementById("drawer-service").textContent = service;
    document.getElementById("drawer-time").textContent = time;
    document.getElementById("drawer-resource").textContent = resource;
    document.getElementById("drawer-estimate").textContent = estimate;
    document.getElementById("drawer-status").value = status;
    document.getElementById("booking-detail-drawer").showModal();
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
                        {"Pickup Arriving · BK-9039"}
                      </p>
                      <p className={"text-light-on-surface-variant dark:text-dark-on-surface-variant"}>
                        {"2024 Porsche 911 Carrera en route to Studio A."}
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
                    {"Bookings"}
                  </span>
                </nav>
                <div className={"flex flex-wrap items-baseline gap-gutter-md"}>
                  <h1
                    className={
                      "font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface"
                    }
                  >
                    {"Bookings & Appointments"}
                  </h1>
                  <span
                    className={
                      "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }
                  >
                    {"Bay Schedule · Home Visits · Pickup & Delivery"}
                  </span>
                </div>
              </div>
              <div className={"flex flex-wrap items-center gap-gutter-sm"}>
                <button
                  type={"button"}
                  onClick={(event) => document.getElementById("new-booking-modal").showModal()}
                  className={
                    "inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change"
                  }
                >
                  <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
                    {"local_shipping"}
                  </span>
                  <span className={"font-label text-label-lg"}>{"Schedule Pickup"}</span>
                </button>
                <button
                  type={"button"}
                  onClick={(event) => document.getElementById("new-booking-modal").showModal()}
                  className={
                    "inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90 transition-colors duration-state-change"
                  }
                >
                  <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
                    {"add"}
                  </span>
                  <span className={"font-label text-label-lg"}>{"New Booking"}</span>
                </button>
              </div>
            </section>

            <section
              aria-label={"Booking summary metrics"}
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
                    {"Today's Appointments"}
                  </h2>
                  <span
                    className={
                      "material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary"
                    }
                    aria-hidden={"true"}
                  >
                    {"event_available"}
                  </span>
                </header>
                <div className={"flex items-baseline justify-between gap-gutter-sm"}>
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
                    {"8 bay · 3 home · 3 pickup"}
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
                    {"Pending Confirmation"}
                  </h2>
                  <span
                    className={
                      "material-symbols-outlined text-[18px] text-light-warning dark:text-dark-warning"
                    }
                    aria-hidden={"true"}
                  >
                    {"schedule"}
                  </span>
                </header>
                <div className={"flex items-baseline justify-between gap-gutter-sm"}>
                  <span
                    className={
                      "font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums"
                    }
                  >
                    {"3"}
                  </span>
                  <span className={"font-body text-body-sm text-light-warning dark:text-dark-warning"}>
                    {"Awaiting slot lock"}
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
                    {"Bay Capacity"}
                  </h2>
                  <span
                    className={
                      "material-symbols-outlined text-[18px] text-light-secondary dark:text-dark-secondary"
                    }
                    aria-hidden={"true"}
                  >
                    {"garage"}
                  </span>
                </header>
                <div className={"flex items-baseline justify-between gap-gutter-sm"}>
                  <span
                    className={
                      "font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums"
                    }
                  >
                    {"92%"}
                  </span>
                  <span className={"font-body text-body-sm text-light-success dark:text-dark-success"}>
                    {"2 slots open after 3 PM"}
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
                    {"Mobile & Pickup Fleet"}
                  </h2>
                  <span
                    className={
                      "material-symbols-outlined text-[18px] text-light-tertiary dark:text-dark-tertiary"
                    }
                    aria-hidden={"true"}
                  >
                    {"local_shipping"}
                  </span>
                </header>
                <div className={"flex items-baseline justify-between gap-gutter-sm"}>
                  <span
                    className={
                      "font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums"
                    }
                  >
                    {"4 / 4"}
                  </span>
                  <span
                    className={
                      "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }
                  >
                    {"Vans & drivers dispatched"}
                  </span>
                </div>
              </article>
            </section>

            <section
              className={
                "rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-gutter-md flex flex-col lg:flex-row lg:items-center lg:justify-between gap-gutter-md"
              }
            >
              <div className={"flex flex-wrap items-center gap-gutter-md"}>
                <div
                  className={
                    "inline-flex items-center rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high"
                  }
                >
                  <button
                    type={"button"}
                    aria-label={"Previous day"}
                    className={
                      "p-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
                    }
                  >
                    <span className={"material-symbols-outlined text-[18px]"}>{"chevron_left"}</span>
                  </button>
                  <span
                    className={
                      "px-gutter-md font-label text-label-lg text-light-on-surface dark:text-dark-on-surface tabular-nums"
                    }
                  >
                    {"Tue, Dec 15, 2026"}
                  </span>
                  <button
                    type={"button"}
                    aria-label={"Next day"}
                    className={
                      "p-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
                    }
                  >
                    <span className={"material-symbols-outlined text-[18px]"}>{"chevron_right"}</span>
                  </button>
                </div>
                <div
                  className={"flex flex-wrap items-center gap-gutter-xs"}
                  role={"group"}
                  aria-label={"Filter by booking channel"}
                >
                  <button
                    type={"button"}
                    onClick={(event) => filterChannel("all", event.currentTarget)}
                    className={
                      "channel-chip px-gutter-md py-gutter-xs rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm"
                    }
                  >
                    <span>{"All (14)"}</span>
                  </button>
                  <button
                    type={"button"}
                    onClick={(event) => filterChannel("bay", event.currentTarget)}
                    className={
                      "channel-chip px-gutter-md py-gutter-xs rounded-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-sm"
                    }
                  >
                    <span>{"In-Workshop (8)"}</span>
                  </button>
                  <button
                    type={"button"}
                    onClick={(event) => filterChannel("home", event.currentTarget)}
                    className={
                      "channel-chip px-gutter-md py-gutter-xs rounded-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-sm"
                    }
                  >
                    <span>{"Home Service (3)"}</span>
                  </button>
                  <button
                    type={"button"}
                    onClick={(event) => filterChannel("pickup", event.currentTarget)}
                    className={
                      "channel-chip px-gutter-md py-gutter-xs rounded-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-sm"
                    }
                  >
                    <span>{"Pickup & Delivery (3)"}</span>
                  </button>
                </div>
              </div>

              <div
                className={
                  "inline-flex items-center rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high p-1 self-start lg:self-auto"
                }
                role={"tablist"}
                aria-label={"Bookings view mode"}
              >
                <button
                  id={"tab-calendar"}
                  type={"button"}
                  role={"tab"}
                  aria-selected={"true"}
                  onClick={(event) => switchView("calendar")}
                  className={
                    "inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-sm bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface shadow-sm font-label text-label-lg"
                  }
                >
                  <span className={"material-symbols-outlined text-[16px]"} aria-hidden={"true"}>
                    {"calendar_view_day"}
                  </span>
                  <span>{"Bay Calendar"}</span>
                </button>
                <button
                  id={"tab-list"}
                  type={"button"}
                  role={"tab"}
                  aria-selected={"false"}
                  onClick={(event) => switchView("list")}
                  className={
                    "inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-sm text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-lg"
                  }
                >
                  <span className={"material-symbols-outlined text-[16px]"} aria-hidden={"true"}>
                    {"view_list"}
                  </span>
                  <span>{"Appointment List"}</span>
                </button>
              </div>
            </section>

            <section
              id={"panel-calendar"}
              role={"tabpanel"}
              aria-labelledby={"tab-calendar"}
              className={
                "rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container overflow-hidden flex flex-col"
              }
            >
              <div className={"overflow-x-auto"}>
                <div className={"min-w-[960px]"}>
                  <div
                    className={
                      "grid grid-cols-12 border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high"
                    }
                  >
                    <div
                      className={
                        "col-span-3 px-gutter-lg py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase border-r border-light-outline-variant dark:border-dark-outline-variant"
                      }
                    >
                      <span>{"Bay / Dispatch Resource"}</span>
                    </div>
                    <div
                      className={
                        "col-span-9 grid grid-cols-9 divide-x divide-light-outline-variant dark:divide-dark-outline-variant"
                      }
                    >
                      <div
                        className={
                          "px-gutter-sm py-gutter-sm font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-center"
                        }
                      >
                        {"08:00"}
                      </div>
                      <div
                        className={
                          "px-gutter-sm py-gutter-sm font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-center"
                        }
                      >
                        {"09:00"}
                      </div>
                      <div
                        className={
                          "px-gutter-sm py-gutter-sm font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-center"
                        }
                      >
                        {"10:00"}
                      </div>
                      <div
                        className={
                          "px-gutter-sm py-gutter-sm font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-center"
                        }
                      >
                        {"11:00"}
                      </div>
                      <div
                        className={
                          "px-gutter-sm py-gutter-sm font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-center"
                        }
                      >
                        {"12:00"}
                      </div>
                      <div
                        className={
                          "px-gutter-sm py-gutter-sm font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-center"
                        }
                      >
                        {"01:00"}
                      </div>
                      <div
                        className={
                          "px-gutter-sm py-gutter-sm font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-center"
                        }
                      >
                        {"02:00"}
                      </div>
                      <div
                        className={
                          "px-gutter-sm py-gutter-sm font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-center"
                        }
                      >
                        {"03:00"}
                      </div>
                      <div
                        className={
                          "px-gutter-sm py-gutter-sm font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-center"
                        }
                      >
                        {"04:00"}
                      </div>
                    </div>
                  </div>

                  <div className={"divide-y divide-light-outline-variant dark:divide-dark-outline-variant"}>
                    <div className={"booking-row grid grid-cols-12 items-stretch"} data-channel={"bay"}>
                      <div
                        className={
                          "col-span-3 px-gutter-lg py-gutter-md border-r border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-center"
                        }
                      >
                        <span
                          className={
                            "font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                          }
                        >
                          {"Bay 01 · Mechanical"}
                        </span>
                        <span
                          className={
                            "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          }
                        >
                          {"Tech: Carlos Mendez"}
                        </span>
                      </div>
                      <div className={"col-span-9 grid grid-cols-9 gap-1 p-gutter-xs items-center"}>
                        <button
                          type={"button"}
                          onClick={(event) =>
                            openBookingDetail(
                              "BK-9035",
                              "Daniel Kim · 2021 VW Golf GTI",
                              "60k Major Service & Timing Check",
                              "08:00 AM – 11:00 AM",
                              "Bay 01 · Carlos Mendez",
                              "In Progress",
                              "$1,180",
                            )
                          }
                          className={
                            "col-start-1 col-span-3 text-left rounded-sm border border-light-info/30 bg-light-info-container dark:bg-dark-info-container text-light-on-info-container dark:text-dark-on-info-container px-gutter-sm py-gutter-xs hover:opacity-90"
                          }
                        >
                          <div className={"font-label text-label-sm truncate"}>{"2021 VW Golf GTI"}</div>
                          <div className={"font-body text-body-sm truncate"}>{"60k Major Service"}</div>
                        </button>
                        <button
                          type={"button"}
                          onClick={(event) =>
                            openBookingDetail(
                              "BK-9042",
                              "Rachel Green · 2020 Subaru Outback",
                              "Suspension Bushing & Alignment",
                              "01:00 PM – 03:00 PM",
                              "Bay 01 · Carlos Mendez",
                              "Confirmed",
                              "$640",
                            )
                          }
                          className={
                            "col-start-6 col-span-2 text-left rounded-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface px-gutter-sm py-gutter-xs hover:border-light-primary dark:hover:border-dark-primary"
                          }
                        >
                          <div className={"font-label text-label-sm truncate"}>{"2020 Outback"}</div>
                          <div
                            className={
                              "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate"
                            }
                          >
                            {"Suspension"}
                          </div>
                        </button>
                      </div>
                    </div>

                    <div className={"booking-row grid grid-cols-12 items-stretch"} data-channel={"bay"}>
                      <div
                        className={
                          "col-span-3 px-gutter-lg py-gutter-md border-r border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-center"
                        }
                      >
                        <span
                          className={
                            "font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                          }
                        >
                          {"Bay 02 · Mechanical"}
                        </span>
                        <span
                          className={
                            "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          }
                        >
                          {"Tech: Carlos Mendez"}
                        </span>
                      </div>
                      <div className={"col-span-9 grid grid-cols-9 gap-1 p-gutter-xs items-center"}>
                        <button
                          type={"button"}
                          onClick={(event) =>
                            openBookingDetail(
                              "BK-9038",
                              "David Okafor · 2020 BMW X5",
                              "Front & Rear Brake Pads & Rotors",
                              "09:00 AM – 12:00 PM",
                              "Bay 02 · Carlos Mendez",
                              "In Progress",
                              "$1,120",
                            )
                          }
                          className={
                            "col-start-2 col-span-3 text-left rounded-sm border border-light-info/30 bg-light-info-container dark:bg-dark-info-container text-light-on-info-container dark:text-dark-on-info-container px-gutter-sm py-gutter-xs hover:opacity-90"
                          }
                        >
                          <div className={"font-label text-label-sm truncate"}>{"2020 BMW X5"}</div>
                          <div className={"font-body text-body-sm truncate"}>{"Brake Pads & Rotors"}</div>
                        </button>
                        <button
                          type={"button"}
                          onClick={(event) =>
                            openBookingDetail(
                              "BK-9043",
                              "Victor Cruz · 2022 Ford F-150",
                              "Transmission Fluid Flush",
                              "02:00 PM – 04:00 PM",
                              "Bay 02 · Carlos Mendez",
                              "Confirmed",
                              "$490",
                            )
                          }
                          className={
                            "col-start-7 col-span-2 text-left rounded-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface px-gutter-sm py-gutter-xs hover:border-light-primary dark:hover:border-dark-primary"
                          }
                        >
                          <div className={"font-label text-label-sm truncate"}>{"2022 Ford F-150"}</div>
                          <div
                            className={
                              "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate"
                            }
                          >
                            {"Trans Flush"}
                          </div>
                        </button>
                      </div>
                    </div>

                    <div className={"booking-row grid grid-cols-12 items-stretch"} data-channel={"bay"}>
                      <div
                        className={
                          "col-span-3 px-gutter-lg py-gutter-md border-r border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-center"
                        }
                      >
                        <span
                          className={
                            "font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                          }
                        >
                          {"Studio A · Detailing & PPF"}
                        </span>
                        <span
                          className={
                            "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          }
                        >
                          {"Tech: Hannah Brooks"}
                        </span>
                      </div>
                      <div className={"col-span-9 grid grid-cols-9 gap-1 p-gutter-xs items-center"}>
                        <button
                          type={"button"}
                          onClick={(event) =>
                            openBookingDetail(
                              "BK-9041",
                              "Elena Rostova · 2022 BMW M340i",
                              "XPEL Front PPF + Ceramic Topcoat",
                              "08:00 AM – 01:00 PM",
                              "Studio A · Hannah Brooks",
                              "In Progress",
                              "$2,450",
                            )
                          }
                          className={
                            "col-start-1 col-span-5 text-left rounded-sm border border-light-secondary/30 bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container px-gutter-sm py-gutter-xs hover:opacity-90"
                          }
                        >
                          <div className={"font-label text-label-sm truncate"}>
                            {"2022 BMW M340i · PPF Front + Ceramic"}
                          </div>
                          <div className={"font-body text-body-sm truncate"}>
                            {"Elena Rostova · 5h Studio Block"}
                          </div>
                        </button>
                        <button
                          type={"button"}
                          onClick={(event) =>
                            openBookingDetail(
                              "BK-9039",
                              "Sofia Chen · 2024 Porsche 911 Carrera",
                              "9H Ceramic Coating Final Cure & QC",
                              "01:00 PM – 03:00 PM",
                              "Studio A · Hannah Brooks",
                              "Ready",
                              "$1,690",
                            )
                          }
                          className={
                            "col-start-6 col-span-2 text-left rounded-sm border border-light-success/30 bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container px-gutter-sm py-gutter-xs hover:opacity-90"
                          }
                        >
                          <div className={"font-label text-label-sm truncate"}>{"2024 Porsche 911"}</div>
                          <div className={"font-body text-body-sm truncate"}>{"Ready for Delivery"}</div>
                        </button>
                      </div>
                    </div>

                    <div className={"booking-row grid grid-cols-12 items-stretch"} data-channel={"bay"}>
                      <div
                        className={
                          "col-span-3 px-gutter-lg py-gutter-md border-r border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-center"
                        }
                      >
                        <span
                          className={
                            "font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                          }
                        >
                          {"Bay 04 · Electrical & AC"}
                        </span>
                        <span
                          className={
                            "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          }
                        >
                          {"Tech: Tariq Al-Mansoor"}
                        </span>
                      </div>
                      <div className={"col-span-9 grid grid-cols-9 gap-1 p-gutter-xs items-center"}>
                        <button
                          type={"button"}
                          onClick={(event) =>
                            openBookingDetail(
                              "BK-9037",
                              "Priya Nair · 2019 Mercedes C300",
                              "AC Compressor Replacement & R-1234yf",
                              "10:00 AM – 01:00 PM",
                              "Bay 04 · Tariq Al-Mansoor",
                              "Awaiting Approval",
                              "$940",
                            )
                          }
                          className={
                            "col-start-3 col-span-3 text-left rounded-sm border border-light-warning/30 bg-light-warning-container dark:bg-dark-warning-container text-light-on-warning-container dark:text-dark-on-warning-container px-gutter-sm py-gutter-xs hover:opacity-90"
                          }
                        >
                          <div className={"font-label text-label-sm truncate"}>{"2019 Mercedes C300"}</div>
                          <div className={"font-body text-body-sm truncate"}>
                            {"AC Compressor · Awaiting Approval"}
                          </div>
                        </button>
                      </div>
                    </div>

                    <div className={"booking-row grid grid-cols-12 items-stretch"} data-channel={"bay"}>
                      <div
                        className={
                          "col-span-3 px-gutter-lg py-gutter-md border-r border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-center"
                        }
                      >
                        <span
                          className={
                            "font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                          }
                        >
                          {"Bay 05 · Tyres & Alignment"}
                        </span>
                        <span
                          className={
                            "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          }
                        >
                          {"Tech: Leo Vargas"}
                        </span>
                      </div>
                      <div className={"col-span-9 grid grid-cols-9 gap-1 p-gutter-xs items-center"}>
                        <button
                          type={"button"}
                          onClick={(event) =>
                            openBookingDetail(
                              "BK-9044",
                              "Liam Gallagher · 2022 Tesla Model 3",
                              "4x Michelin PS4S + 4-Wheel Alignment",
                              "01:00 PM – 03:00 PM",
                              "Bay 05 · Leo Vargas",
                              "Confirmed",
                              "$1,540",
                            )
                          }
                          className={
                            "col-start-6 col-span-2 text-left rounded-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface px-gutter-sm py-gutter-xs hover:border-light-primary dark:hover:border-dark-primary"
                          }
                        >
                          <div className={"font-label text-label-sm truncate"}>{"2022 Tesla Model 3"}</div>
                          <div
                            className={
                              "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate"
                            }
                          >
                            {"Tyres & Alignment"}
                          </div>
                        </button>
                      </div>
                    </div>

                    <div className={"booking-row grid grid-cols-12 items-stretch"} data-channel={"bay"}>
                      <div
                        className={
                          "col-span-3 px-gutter-lg py-gutter-md border-r border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-center"
                        }
                      >
                        <span
                          className={
                            "font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                          }
                        >
                          {"Booth 1 · Body & Paint"}
                        </span>
                        <span
                          className={
                            "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          }
                        >
                          {"Tech: Owen Gallagher"}
                        </span>
                      </div>
                      <div className={"col-span-9 grid grid-cols-9 gap-1 p-gutter-xs items-center"}>
                        <button
                          type={"button"}
                          onClick={(event) =>
                            openBookingDetail(
                              "BK-9045",
                              "Hannah Kim · 2021 Lexus RX350",
                              "Rear Quarter Denting & Pearl Respray",
                              "02:00 PM – 05:00 PM",
                              "Booth 1 · Owen Gallagher",
                              "Confirmed",
                              "$1,380",
                            )
                          }
                          className={
                            "col-start-7 col-span-3 text-left rounded-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface px-gutter-sm py-gutter-xs hover:border-light-primary dark:hover:border-dark-primary"
                          }
                        >
                          <div className={"font-label text-label-sm truncate"}>{"2021 Lexus RX350"}</div>
                          <div
                            className={
                              "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate"
                            }
                          >
                            {"Denting & Respray"}
                          </div>
                        </button>
                      </div>
                    </div>

                    <div className={"booking-row grid grid-cols-12 items-stretch"} data-channel={"home"}>
                      <div
                        className={
                          "col-span-3 px-gutter-lg py-gutter-md border-r border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-center"
                        }
                      >
                        <span
                          className={
                            "font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                          }
                        >
                          {"Home Van 01 · Mobile"}
                        </span>
                        <span
                          className={
                            "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          }
                        >
                          {"Tech: Maya Lin"}
                        </span>
                      </div>
                      <div className={"col-span-9 grid grid-cols-9 gap-1 p-gutter-xs items-center"}>
                        <button
                          type={"button"}
                          onClick={(event) =>
                            openBookingDetail(
                              "BK-9040",
                              "Marcus Vance · 2021 Audi Q7",
                              "Home Service · AGM Battery & OBD Scan",
                              "11:00 AM – 01:00 PM",
                              "Home Van 01 · Maya Lin",
                              "Awaiting Approval",
                              "$680",
                            )
                          }
                          className={
                            "col-start-4 col-span-2 text-left rounded-sm border border-light-warning/30 bg-light-warning-container dark:bg-dark-warning-container text-light-on-warning-container dark:text-dark-on-warning-container px-gutter-sm py-gutter-xs hover:opacity-90"
                          }
                        >
                          <div className={"font-label text-label-sm truncate"}>{"2021 Audi Q7"}</div>
                          <div className={"font-body text-body-sm truncate"}>{"Home Battery & Scan"}</div>
                        </button>
                      </div>
                    </div>

                    <div className={"booking-row grid grid-cols-12 items-stretch"} data-channel={"pickup"}>
                      <div
                        className={
                          "col-span-3 px-gutter-lg py-gutter-md border-r border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-center"
                        }
                      >
                        <span
                          className={
                            "font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                          }
                        >
                          {"Pickup & Delivery"}
                        </span>
                        <span
                          className={
                            "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          }
                        >
                          {"Driver: Samira Haddad"}
                        </span>
                      </div>
                      <div className={"col-span-9 grid grid-cols-9 gap-1 p-gutter-xs items-center"}>
                        <button
                          type={"button"}
                          onClick={(event) =>
                            openBookingDetail(
                              "BK-9046",
                              "Nadia Patel · 2023 Range Rover Sport",
                              "Pickup · Full Interior & Exterior Detail",
                              "12:00 PM – 02:00 PM",
                              "Pickup Fleet · Samira Haddad",
                              "Confirmed",
                              "$420",
                            )
                          }
                          className={
                            "col-start-5 col-span-2 text-left rounded-sm border border-light-secondary/30 bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container px-gutter-sm py-gutter-xs hover:opacity-90"
                          }
                        >
                          <div className={"font-label text-label-sm truncate"}>{"2023 Range Rover"}</div>
                          <div className={"font-body text-body-sm truncate"}>{"Pickup · Full Detail"}</div>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section
              id={"panel-list"}
              role={"tabpanel"}
              aria-labelledby={"tab-list"}
              hidden={true}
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
                        <span>{"Booking ID"}</span>
                      </th>
                      <th
                        scope={"col"}
                        className={
                          "px-gutter-lg py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                        }
                      >
                        <span>{"Time & Bay"}</span>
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
                        <span>{"Action"}</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className={"divide-y divide-light-outline-variant dark:divide-dark-outline-variant"}>
                    <tr
                      className={
                        "booking-row hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high"
                      }
                      data-channel={"bay"}
                    >
                      <td
                        className={
                          "px-gutter-lg py-gutter-sm font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap"
                        }
                      >
                        {"BK-9041"}
                      </td>
                      <td
                        className={
                          "px-gutter-lg py-gutter-sm font-body text-body-sm text-light-on-surface dark:text-dark-on-surface whitespace-nowrap"
                        }
                      >
                        {"08:00 AM · Studio A"}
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
                        {"XPEL Front PPF + Ceramic"}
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
                      <td className={"px-gutter-lg py-gutter-sm text-right"}>
                        <button
                          type={"button"}
                          onClick={(event) =>
                            openBookingDetail(
                              "BK-9041",
                              "Elena Rostova · 2022 BMW M340i",
                              "XPEL Front PPF + Ceramic Topcoat",
                              "08:00 AM – 01:00 PM",
                              "Studio A · Hannah Brooks",
                              "In Progress",
                              "$2,450",
                            )
                          }
                          className={
                            "font-label text-label-lg text-light-primary dark:text-dark-primary hover:underline"
                          }
                        >
                          {"Manage"}
                        </button>
                      </td>
                    </tr>
                    <tr
                      className={
                        "booking-row hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high"
                      }
                      data-channel={"home"}
                    >
                      <td
                        className={
                          "px-gutter-lg py-gutter-sm font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap"
                        }
                      >
                        {"BK-9040"}
                      </td>
                      <td
                        className={
                          "px-gutter-lg py-gutter-sm font-body text-body-sm text-light-on-surface dark:text-dark-on-surface whitespace-nowrap"
                        }
                      >
                        {"11:00 AM · Home Van 01"}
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
                        {"AGM Battery & OBD Scan"}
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
                      <td className={"px-gutter-lg py-gutter-sm text-right"}>
                        <button
                          type={"button"}
                          onClick={(event) =>
                            openBookingDetail(
                              "BK-9040",
                              "Marcus Vance · 2021 Audi Q7",
                              "Home Service · AGM Battery & OBD Scan",
                              "11:00 AM – 01:00 PM",
                              "Home Van 01 · Maya Lin",
                              "Awaiting Approval",
                              "$680",
                            )
                          }
                          className={
                            "font-label text-label-lg text-light-primary dark:text-dark-primary hover:underline"
                          }
                        >
                          {"Manage"}
                        </button>
                      </td>
                    </tr>
                    <tr
                      className={
                        "booking-row hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high"
                      }
                      data-channel={"pickup"}
                    >
                      <td
                        className={
                          "px-gutter-lg py-gutter-sm font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap"
                        }
                      >
                        {"BK-9046"}
                      </td>
                      <td
                        className={
                          "px-gutter-lg py-gutter-sm font-body text-body-sm text-light-on-surface dark:text-dark-on-surface whitespace-nowrap"
                        }
                      >
                        {"12:00 PM · Pickup Fleet"}
                      </td>
                      <td className={"px-gutter-lg py-gutter-sm"}>
                        <div
                          className={
                            "font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                          }
                        >
                          {"Nadia Patel"}
                        </div>
                        <div
                          className={
                            "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          }
                        >
                          {"2023 Range Rover Sport"}
                        </div>
                      </td>
                      <td
                        className={
                          "px-gutter-lg py-gutter-sm font-body text-body-sm text-light-on-surface dark:text-dark-on-surface"
                        }
                      >
                        {"Full Interior & Exterior Detail"}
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
                          <span className={"font-label text-label-sm"}>{"Confirmed"}</span>
                        </span>
                      </td>
                      <td className={"px-gutter-lg py-gutter-sm text-right"}>
                        <button
                          type={"button"}
                          onClick={(event) =>
                            openBookingDetail(
                              "BK-9046",
                              "Nadia Patel · 2023 Range Rover Sport",
                              "Pickup · Full Interior & Exterior Detail",
                              "12:00 PM – 02:00 PM",
                              "Pickup Fleet · Samira Haddad",
                              "Confirmed",
                              "$420",
                            )
                          }
                          className={
                            "font-label text-label-lg text-light-primary dark:text-dark-primary hover:underline"
                          }
                        >
                          {"Manage"}
                        </button>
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
        id={"booking-detail-drawer"}
        aria-labelledby={"drawer-booking-title"}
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
                  id={"drawer-booking-id"}
                  className={"font-mono text-mono-sm text-light-primary dark:text-dark-primary"}
                >
                  {"BK-9041"}
                </span>
                <h2 id={"drawer-booking-title"} className={"font-headline text-headline-sm"}>
                  {"Appointment Details"}
                </h2>
              </div>
              <button
                type={"button"}
                onClick={(event) => document.getElementById("booking-detail-drawer").close()}
                aria-label={"Close dialog"}
                className={
                  "p-1 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high"
                }
              >
                <span className={"material-symbols-outlined text-[20px]"}>{"close"}</span>
              </button>
            </header>
            <div className={"p-gutter-xl flex flex-col gap-gutter-lg"}>
              <div className={"flex flex-col gap-1"}>
                <span
                  className={
                    "font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                  }
                >
                  {"Customer & Vehicle"}
                </span>
                <p
                  id={"drawer-customer"}
                  className={"font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface"}
                >
                  {"Elena Rostova · 2022 BMW M340i"}
                </p>
              </div>
              <div className={"flex flex-col gap-1"}>
                <span
                  className={
                    "font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                  }
                >
                  {"Service Scope"}
                </span>
                <p
                  id={"drawer-service"}
                  className={"font-body text-body-md text-light-on-surface dark:text-dark-on-surface"}
                >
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
                    {"Time Slot"}
                  </span>
                  <p
                    id={"drawer-time"}
                    className={"font-body text-body-sm text-light-on-surface dark:text-dark-on-surface"}
                  >
                    {"08:00 AM – 01:00 PM"}
                  </p>
                </div>
                <div>
                  <span
                    className={
                      "font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }
                  >
                    {"Estimate"}
                  </span>
                  <p
                    id={"drawer-estimate"}
                    className={
                      "font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums"
                    }
                  >
                    {"$2,450"}
                  </p>
                </div>
              </div>
              <div className={"flex flex-col gap-1"}>
                <span
                  className={
                    "font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                  }
                >
                  {"Assigned Resource"}
                </span>
                <p
                  id={"drawer-resource"}
                  className={"font-body text-body-md text-light-on-surface dark:text-dark-on-surface"}
                >
                  {"Studio A · Hannah Brooks"}
                </p>
              </div>
              <label className={"flex flex-col gap-gutter-xs"}>
                <span className={"font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"}>
                  {"Appointment Status"}
                </span>
                <select
                  id={"drawer-status"}
                  className={
                    "w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary dark:focus:border-dark-primary focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus:outline-none"
                  }
                >
                  <option>{"Confirmed"}</option>
                  <option>{"Checked In"}</option>
                  <option>{"In Progress"}</option>
                  <option>{"Awaiting Approval"}</option>
                  <option>{"Ready"}</option>
                  <option>{"Cancelled"}</option>
                </select>
              </label>
            </div>
          </div>
          <footer
            className={
              "flex items-center justify-between gap-gutter-sm px-gutter-xl py-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high"
            }
          >
            <button
              type={"button"}
              onClick={(event) => document.getElementById("booking-detail-drawer").close()}
              className={
                "px-gutter-lg py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-label text-label-lg"
              }
            >
              <span>{"Reschedule"}</span>
            </button>
            <button
              type={"button"}
              onClick={(event) => document.getElementById("booking-detail-drawer").close()}
              className={
                "px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg"
              }
            >
              <span>{"Convert to Job Card"}</span>
            </button>
          </footer>
        </div>
      </dialog>

      <dialog
        id={"new-booking-modal"}
        aria-labelledby={"new-booking-title"}
        aria-describedby={"new-booking-desc"}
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
            <h2 id={"new-booking-title"} className={"font-headline text-headline-sm"}>
              {"New Appointment Booking"}
            </h2>
            <p
              id={"new-booking-desc"}
              className={
                "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
              }
            >
              {"Reserve a workshop bay, home-service van, or vehicle pickup."}
            </p>
          </div>
          <button
            type={"button"}
            onClick={(event) => document.getElementById("new-booking-modal").close()}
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
              {"Customer Name or Plate"}
            </span>
            <input
              type={"text"}
              placeholder={"e.g. Elena Rostova · CA 8492-KL"}
              className={
                "w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary dark:focus:border-dark-primary focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus:outline-none"
              }
            />
          </label>
          <div className={"grid grid-cols-2 gap-gutter-md"}>
            <label className={"flex flex-col gap-gutter-xs"}>
              <span className={"font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"}>
                {"Service Channel"}
              </span>
              <select
                className={
                  "w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary dark:focus:border-dark-primary focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus:outline-none"
                }
              >
                <option>{"In-Workshop Bay"}</option>
                <option>{"Home-Service Van"}</option>
                <option>{"Vehicle Pickup & Delivery"}</option>
              </select>
            </label>
            <label className={"flex flex-col gap-gutter-xs"}>
              <span className={"font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"}>
                {"Time Slot"}
              </span>
              <select
                className={
                  "w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary dark:focus:border-dark-primary focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus:outline-none"
                }
              >
                <option>{"09:00 AM – 11:00 AM"}</option>
                <option>{"11:30 AM – 01:30 PM"}</option>
                <option>{"02:00 PM – 04:00 PM"}</option>
                <option>{"03:30 PM – 05:30 PM"}</option>
              </select>
            </label>
          </div>
          <label className={"flex flex-col gap-gutter-xs"}>
            <span className={"font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"}>
              {"Service Type"}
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
            onClick={(event) => document.getElementById("new-booking-modal").close()}
            className={
              "px-gutter-lg py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-label text-label-lg"
            }
          >
            <span>{"Cancel"}</span>
          </button>
          <button
            type={"button"}
            onClick={(event) => document.getElementById("new-booking-modal").close()}
            className={
              "px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg"
            }
          >
            <span>{"Confirm Booking"}</span>
          </button>
        </footer>
      </dialog>

      <MobileMenu route={route} />
    </>
  );
}
