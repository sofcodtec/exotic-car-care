import Live from "./Live";
import React from "react";
import { Sidebar, MobileMenu } from "./Navigation";
export default function Vehicles({ route, dark, toggleTheme }) {
  function openVehicleDrawer(model, plate, vin, owner, odo, service) {
    document.getElementById("veh-drawer-title").textContent = model;
    document.getElementById("veh-plate").textContent = plate;
    document.getElementById("veh-vin").textContent = vin;
    document.getElementById("veh-owner").textContent = owner;
    document.getElementById("veh-odo").textContent = odo;
    document.getElementById("veh-service").textContent = service;
    document.getElementById("vehicle-drawer").showModal();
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
              <button
                type={"button"}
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
                    {"Vehicles"}
                  </span>
                </nav>
                <div className={"flex flex-wrap items-baseline gap-gutter-md"}>
                  <h1
                    className={
                      "font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface"
                    }
                  >
                    {"Vehicle Registry"}
                  </h1>
                  <span
                    className={
                      "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }
                  >
                    {"614 registered vehicles · VIN & service logs"}
                  </span>
                </div>
              </div>
              <div className={"flex flex-wrap items-center gap-gutter-sm"}>
                <button
                  type={"button"}
                  onClick={(event) => document.getElementById("add-vehicle-modal").showModal()}
                  className={
                    "inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90 transition-colors duration-state-change"
                  }
                >
                  <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
                    {"add"}
                  </span>
                  <span className={"font-label text-label-lg"}>{"Register Vehicle"}</span>
                </button>
              </div>
            </section>

            <section
              aria-label={"Vehicle registry metrics"}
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
                    {"Registered Vehicles"}
                  </h2>
                  <span
                    className={
                      "material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary"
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
                      "font-body text-body-sm text-light-success dark:text-dark-success tabular-nums"
                    }
                  >
                    {"+24 this month"}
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
                    {"In Workshop Now"}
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
                    {"22"}
                  </span>
                  <span
                    className={
                      "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }
                  >
                    {"18 active · 4 waiting"}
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
                    {"Service Due (30d)"}
                  </h2>
                  <span
                    className={
                      "material-symbols-outlined text-[18px] text-light-warning dark:text-dark-warning"
                    }
                    aria-hidden={"true"}
                  >
                    {"notifications_active"}
                  </span>
                </header>
                <div className={"flex items-baseline justify-between gap-gutter-sm"}>
                  <span
                    className={
                      "font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums"
                    }
                  >
                    {"31"}
                  </span>
                  <span className={"font-body text-body-sm text-light-warning dark:text-dark-warning"}>
                    {"Reminders queued"}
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
                    {"Active PPF / Ceramic"}
                  </h2>
                  <span
                    className={
                      "material-symbols-outlined text-[18px] text-light-tertiary dark:text-dark-tertiary"
                    }
                    aria-hidden={"true"}
                  >
                    {"verified_user"}
                  </span>
                </header>
                <div className={"flex items-baseline justify-between gap-gutter-sm"}>
                  <span
                    className={
                      "font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums"
                    }
                  >
                    {"118"}
                  </span>
                  <span
                    className={
                      "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }
                  >
                    {"Warranty tracked"}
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
                        {"Vehicle & Plate"}
                      </th>
                      <th
                        scope={"col"}
                        className={
                          "px-gutter-lg py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                        }
                      >
                        {"VIN"}
                      </th>
                      <th
                        scope={"col"}
                        className={
                          "px-gutter-lg py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                        }
                      >
                        {"Owner"}
                      </th>
                      <th
                        scope={"col"}
                        className={
                          "px-gutter-lg py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                        }
                      >
                        {"Odometer"}
                      </th>
                      <th
                        scope={"col"}
                        className={
                          "px-gutter-lg py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                        }
                      >
                        {"Workshop Status"}
                      </th>
                      <th
                        scope={"col"}
                        className={
                          "px-gutter-lg py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase text-right"
                        }
                      >
                        {"History"}
                      </th>
                    </tr>
                  </thead>
                  <tbody className={"divide-y divide-light-outline-variant dark:divide-dark-outline-variant"}>
                    <tr
                      className={
                        "hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change"
                      }
                    >
                      <td className={"px-gutter-lg py-gutter-sm min-w-[180px]"}>
                        <div
                          className={
                            "font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                          }
                        >
                          {"2022 BMW M340i"}
                        </div>
                        <div
                          className={
                            "font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          }
                        >
                          {"CA 8492-KL"}
                        </div>
                      </td>
                      <td
                        className={
                          "px-gutter-lg py-gutter-sm font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap"
                        }
                      >
                        {"WBA5U7C09NFM41820"}
                      </td>
                      <td
                        className={
                          "px-gutter-lg py-gutter-sm font-body text-body-sm text-light-on-surface dark:text-dark-on-surface whitespace-nowrap"
                        }
                      >
                        {"Elena Rostova"}
                      </td>
                      <td
                        className={
                          "px-gutter-lg py-gutter-sm font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums whitespace-nowrap"
                        }
                      >
                        {"28,410 mi"}
                      </td>
                      <td className={"px-gutter-lg py-gutter-sm whitespace-nowrap"}>
                        <span
                          role={"status"}
                          className={
                            "inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-info-container dark:bg-dark-info-container text-light-on-info-container dark:text-dark-on-info-container font-label text-label-sm"
                          }
                        >
                          {"In Studio A"}
                        </span>
                      </td>
                      <td className={"px-gutter-lg py-gutter-sm text-right"}>
                        <button
                          type={"button"}
                          onClick={(event) =>
                            openVehicleDrawer(
                              "2022 BMW M340i",
                              "CA 8492-KL",
                              "WBA5U7C09NFM41820",
                              "Elena Rostova",
                              "28,410 mi",
                              "XPEL Front PPF + Ceramic",
                            )
                          }
                          className={
                            "font-label text-label-lg text-light-primary dark:text-dark-primary hover:underline"
                          }
                        >
                          {"Inspect"}
                        </button>
                      </td>
                    </tr>
                    <tr
                      className={
                        "hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change"
                      }
                    >
                      <td className={"px-gutter-lg py-gutter-sm min-w-[180px]"}>
                        <div
                          className={
                            "font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                          }
                        >
                          {"2024 Porsche 911 Carrera"}
                        </div>
                        <div
                          className={
                            "font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          }
                        >
                          {"CA 911-SFC"}
                        </div>
                      </td>
                      <td
                        className={
                          "px-gutter-lg py-gutter-sm font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap"
                        }
                      >
                        {"WP0AA2A92RS204811"}
                      </td>
                      <td
                        className={
                          "px-gutter-lg py-gutter-sm font-body text-body-sm text-light-on-surface dark:text-dark-on-surface whitespace-nowrap"
                        }
                      >
                        {"Sofia Chen"}
                      </td>
                      <td
                        className={
                          "px-gutter-lg py-gutter-sm font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums whitespace-nowrap"
                        }
                      >
                        {"4,120 mi"}
                      </td>
                      <td className={"px-gutter-lg py-gutter-sm whitespace-nowrap"}>
                        <span
                          role={"status"}
                          className={
                            "inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container font-label text-label-sm"
                          }
                        >
                          {"Ready for Delivery"}
                        </span>
                      </td>
                      <td className={"px-gutter-lg py-gutter-sm text-right"}>
                        <button
                          type={"button"}
                          onClick={(event) =>
                            openVehicleDrawer(
                              "2024 Porsche 911 Carrera",
                              "CA 911-SFC",
                              "WP0AA2A92RS204811",
                              "Sofia Chen",
                              "4,120 mi",
                              "9H Ceramic Coating",
                            )
                          }
                          className={
                            "font-label text-label-lg text-light-primary dark:text-dark-primary hover:underline"
                          }
                        >
                          {"Inspect"}
                        </button>
                      </td>
                    </tr>
                    <tr
                      className={
                        "hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change"
                      }
                    >
                      <td className={"px-gutter-lg py-gutter-sm min-w-[180px]"}>
                        <div
                          className={
                            "font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                          }
                        >
                          {"2020 BMW X5"}
                        </div>
                        <div
                          className={
                            "font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          }
                        >
                          {"TX 419-BWP"}
                        </div>
                      </td>
                      <td
                        className={
                          "px-gutter-lg py-gutter-sm font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap"
                        }
                      >
                        {"5UXCR6C05L9B81402"}
                      </td>
                      <td
                        className={
                          "px-gutter-lg py-gutter-sm font-body text-body-sm text-light-on-surface dark:text-dark-on-surface whitespace-nowrap"
                        }
                      >
                        {"David Okafor"}
                      </td>
                      <td
                        className={
                          "px-gutter-lg py-gutter-sm font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums whitespace-nowrap"
                        }
                      >
                        {"52,190 mi"}
                      </td>
                      <td className={"px-gutter-lg py-gutter-sm whitespace-nowrap"}>
                        <span
                          role={"status"}
                          className={
                            "inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-info-container dark:bg-dark-info-container text-light-on-info-container dark:text-dark-on-info-container font-label text-label-sm"
                          }
                        >
                          {"In Bay 02"}
                        </span>
                      </td>
                      <td className={"px-gutter-lg py-gutter-sm text-right"}>
                        <button
                          type={"button"}
                          onClick={(event) =>
                            openVehicleDrawer(
                              "2020 BMW X5",
                              "TX 419-BWP",
                              "5UXCR6C05L9B81402",
                              "David Okafor",
                              "52,190 mi",
                              "Brake Pads & Rotors",
                            )
                          }
                          className={
                            "font-label text-label-lg text-light-primary dark:text-dark-primary hover:underline"
                          }
                        >
                          {"Inspect"}
                        </button>
                      </td>
                    </tr>
                    <tr
                      className={
                        "hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change"
                      }
                    >
                      <td className={"px-gutter-lg py-gutter-sm min-w-[180px]"}>
                        <div
                          className={
                            "font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                          }
                        >
                          {"2019 Mercedes C300"}
                        </div>
                        <div
                          className={
                            "font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                          }
                        >
                          {"CA 772-RMN"}
                        </div>
                      </td>
                      <td
                        className={
                          "px-gutter-lg py-gutter-sm font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap"
                        }
                      >
                        {"55SWF8DB4KU310944"}
                      </td>
                      <td
                        className={
                          "px-gutter-lg py-gutter-sm font-body text-body-sm text-light-on-surface dark:text-dark-on-surface whitespace-nowrap"
                        }
                      >
                        {"Priya Nair"}
                      </td>
                      <td
                        className={
                          "px-gutter-lg py-gutter-sm font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums whitespace-nowrap"
                        }
                      >
                        {"47,600 mi"}
                      </td>
                      <td className={"px-gutter-lg py-gutter-sm whitespace-nowrap"}>
                        <span
                          role={"status"}
                          className={
                            "inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-warning-container dark:bg-dark-warning-container text-light-on-warning-container dark:text-dark-on-warning-container font-label text-label-sm"
                          }
                        >
                          {"Awaiting Approval"}
                        </span>
                      </td>
                      <td className={"px-gutter-lg py-gutter-sm text-right"}>
                        <button
                          type={"button"}
                          onClick={(event) =>
                            openVehicleDrawer(
                              "2019 Mercedes C300",
                              "CA 772-RMN",
                              "55SWF8DB4KU310944",
                              "Priya Nair",
                              "47,600 mi",
                              "AC Compressor & Recharge",
                            )
                          }
                          className={
                            "font-label text-label-lg text-light-primary dark:text-dark-primary hover:underline"
                          }
                        >
                          {"Inspect"}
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
        id={"vehicle-drawer"}
        aria-labelledby={"veh-drawer-title"}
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
                  id={"veh-plate"}
                  className={"font-mono text-mono-sm text-light-primary dark:text-dark-primary"}
                >
                  {"CA 8492-KL"}
                </span>
                <h2 id={"veh-drawer-title"} className={"font-headline text-headline-sm"}>
                  {"2022 BMW M340i"}
                </h2>
              </div>
              <button
                type={"button"}
                onClick={(event) => document.getElementById("vehicle-drawer").close()}
                aria-label={"Close dialog"}
                className={"p-1 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant"}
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
                  {"VIN"}
                </span>
                <p
                  id={"veh-vin"}
                  className={"font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface"}
                >
                  {"WBA5U7C09NFM41820"}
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
                    {"Owner"}
                  </span>
                  <p id={"veh-owner"} className={"font-label text-label-lg"}>
                    {"Elena Rostova"}
                  </p>
                </div>
                <div>
                  <span
                    className={
                      "font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }
                  >
                    {"Odometer"}
                  </span>
                  <p id={"veh-odo"} className={"font-mono text-mono-sm tabular-nums"}>
                    {"28,410 mi"}
                  </p>
                </div>
              </div>
              <div>
                <span
                  className={
                    "font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                  }
                >
                  {"Current / Last Service"}
                </span>
                <p id={"veh-service"} className={"font-body text-body-md"}>
                  {"XPEL Front PPF + Ceramic"}
                </p>
              </div>
            </div>
          </div>
          <footer
            className={
              "flex items-center justify-end gap-gutter-sm px-gutter-xl py-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high"
            }
          >
            <button
              type={"button"}
              onClick={(event) => document.getElementById("vehicle-drawer").close()}
              className={
                "px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg"
              }
            >
              {"Create Job Card"}
            </button>
          </footer>
        </div>
      </dialog>

      <dialog
        id={"add-vehicle-modal"}
        aria-labelledby={"add-veh-title"}
        className={
          "rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface p-0 w-full max-w-lg shadow-xl backdrop:bg-light-scrim/50"
        }
      >
        <header
          className={
            "flex items-center justify-between px-gutter-xl py-gutter-lg border-b border-light-outline-variant dark:border-dark-outline-variant"
          }
        >
          <h2 id={"add-veh-title"} className={"font-headline text-headline-sm"}>
            {"Register Vehicle"}
          </h2>
          <button
            type={"button"}
            onClick={(event) => document.getElementById("add-vehicle-modal").close()}
            aria-label={"Close dialog"}
            className={"p-1 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant"}
          >
            <span className={"material-symbols-outlined text-[20px]"}>{"close"}</span>
          </button>
        </header>
        <form className={"px-gutter-xl py-gutter-lg flex flex-col gap-gutter-md"}>
          <label className={"flex flex-col gap-gutter-xs"}>
            <span className={"font-label text-label-lg"}>{"VIN (17-character)"}</span>
            <input
              type={"text"}
              placeholder={"WBA5U7C09NFM41820"}
              className={
                "w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-gutter-md py-gutter-sm font-mono text-mono-sm focus:border-light-primary dark:focus:border-dark-primary focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus:outline-none"
              }
            />
          </label>
          <div className={"grid grid-cols-2 gap-gutter-md"}>
            <label className={"flex flex-col gap-gutter-xs"}>
              <span className={"font-label text-label-lg"}>{"License Plate"}</span>
              <input
                type={"text"}
                placeholder={"CA 8492-KL"}
                className={
                  "w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md focus:border-light-primary dark:focus:border-dark-primary focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus:outline-none"
                }
              />
            </label>
            <label className={"flex flex-col gap-gutter-xs"}>
              <span className={"font-label text-label-lg"}>{"Current Odometer"}</span>
              <input
                type={"number"}
                placeholder={"28410"}
                className={
                  "w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md focus:border-light-primary dark:focus:border-dark-primary focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus:outline-none"
                }
              />
            </label>
          </div>
        </form>
        <footer
          className={
            "flex items-center justify-end gap-gutter-sm px-gutter-xl py-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high"
          }
        >
          <button
            type={"button"}
            onClick={(event) => document.getElementById("add-vehicle-modal").close()}
            className={
              "px-gutter-lg py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-lg"
            }
          >
            {"Cancel"}
          </button>
          <button
            type={"button"}
            onClick={(event) => document.getElementById("add-vehicle-modal").close()}
            className={
              "px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg"
            }
          >
            {"Save Vehicle"}
          </button>
        </footer>
      </dialog>
      <MobileMenu route={route} />
    </>
  );
}
