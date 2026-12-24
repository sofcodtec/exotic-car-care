import React from "react";
import { api } from "../shared/api";
import { StoreControl,useAdmin } from "./AccessContext";
async function signOut() {
  try {
    await api("logout", {});
    localStorage.setItem("af-refresh", String(Date.now()));
    location.replace("/admin");
    location.reload();
  } catch (err) { alert(err.message); }
}
export function Sidebar({ route }) {
  const role=useAdmin()?.session.role;
  return (
    <aside
      className={
        "hidden lg:flex lg:flex-col lg:w-[248px] lg:shrink-0 min-h-screen bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-r border-light-outline-variant dark:border-dark-outline-variant"
      }
    >
      <a className="ecc-logo" href="#dashboard">
        <img src="/exotic-transparent.png" alt="Exotic Car Care" />
      </a>
      <nav
        aria-label={"Main navigation"}
        className={
          "flex-1 overflow-y-auto px-gutter-md py-gutter-lg flex flex-col gap-gutter-lg"
        }
      >
        <StoreControl />
        <div className={"flex flex-col gap-gutter-xs"}>
          <span
            className={
              "px-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
            }
          >
            {"Operations"}
          </span>
          <a
            aria-current={route === "dashboard" ? "page" : undefined}
            href={"#dashboard"}
            className={
              "flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded font-label text-label-lg transition-colors " +
              (route === "dashboard"
                ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container")
            }
          >
            <span
              className={"material-symbols-outlined text-[18px]"}
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              {"dashboard"}
            </span>
            <span className={"font-label text-label-lg"}>{"Dashboard"}</span>
          </a>
          <a
            aria-current={route === "bookings" ? "page" : undefined}
            href={"#bookings"}
            className={
              "flex items-center justify-between gap-gutter-sm px-gutter-sm py-gutter-sm rounded font-label text-label-lg transition-colors " +
              (route === "bookings"
                ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container")
            }
          >
            <span className={"flex items-center gap-gutter-sm"}>
              <span className={"material-symbols-outlined text-[18px]"}>
                {"calendar_month"}
              </span>
              <span className={"font-label text-label-lg"}>{"Bookings"}</span>
            </span>
            <span
              className={
                "font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums"
              }
            >
              {"14"}
            </span>
          </a>
          <a
            aria-current={route === "workshop-jobs" ? "page" : undefined}
            href={"#workshop-jobs"}
            className={
              "flex items-center justify-between gap-gutter-sm px-gutter-sm py-gutter-sm rounded font-label text-label-lg transition-colors " +
              (route === "workshop-jobs"
                ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container")
            }
          >
            <span className={"flex items-center gap-gutter-sm"}>
              <span className={"material-symbols-outlined text-[18px]"}>
                {"build"}
              </span>
              <span className={"font-label text-label-lg"}>
                {"Workshop Jobs"}
              </span>
            </span>
            <span
              className={
                "font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums"
              }
            >
              {"18"}
            </span>
          </a>
          <a
            aria-current={route === "home-services" ? "page" : undefined}
            href={"#home-services"}
            className={
              "flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded font-label text-label-lg transition-colors " +
              (route === "home-services"
                ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container")
            }
          >
            <span className={"material-symbols-outlined text-[18px]"}>
              {"home_repair_service"}
            </span>
            <span className={"font-label text-label-lg"}>
              {"Home Services"}
            </span>
          </a>
          <a
            aria-current={route === "pickup-delivery" ? "page" : undefined}
            href={"#pickup-delivery"}
            className={
              "flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded font-label text-label-lg transition-colors " +
              (route === "pickup-delivery"
                ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container")
            }
          >
            <span className={"material-symbols-outlined text-[18px]"}>
              {"local_shipping"}
            </span>
            <span className={"font-label text-label-lg"}>
              {"Pickup & Delivery"}
            </span>
          </a>
        </div>
        <div className={"flex flex-col gap-gutter-xs"}>
          <span
            className={
              "px-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
            }
          >
            {"Garage & Fleet"}
          </span>
          <a
            aria-current={route === "customers" ? "page" : undefined}
            href={"#customers"}
            className={
              "flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded font-label text-label-lg transition-colors " +
              (route === "customers"
                ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container")
            }
          >
            <span className={"material-symbols-outlined text-[18px]"}>
              {"group"}
            </span>
            <span className={"font-label text-label-lg"}>{"Customers"}</span>
          </a>
          <a
            aria-current={route === "vehicles" ? "page" : undefined}
            href={"#vehicles"}
            className={
              "flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded font-label text-label-lg transition-colors " +
              (route === "vehicles"
                ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container")
            }
          >
            <span className={"material-symbols-outlined text-[18px]"}>
              {"directions_car"}
            </span>
            <span className={"font-label text-label-lg"}>{"Vehicles"}</span>
          </a>
          <a
            aria-current={route === "inventory" ? "page" : undefined}
            href={"#inventory"}
            className={
              "flex items-center justify-between gap-gutter-sm px-gutter-sm py-gutter-sm rounded font-label text-label-lg transition-colors " +
              (route === "inventory"
                ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container")
            }
          >
            <span className={"flex items-center gap-gutter-sm"}>
              <span className={"material-symbols-outlined text-[18px]"}>
                {"inventory_2"}
              </span>
              <span className={"font-label text-label-lg"}>{"Inventory"}</span>
            </span>
            <span
              role={"status"}
              className={
                "inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-light-warning-container dark:bg-dark-warning-container text-light-on-warning-container dark:text-dark-on-warning-container tabular-nums"
              }
            >
              <span className={"font-label text-label-sm"}>{"4"}</span>
            </span>
          </a>
          <a
            aria-current={route === "employees" ? "page" : undefined}
            href={"#employees"}
            className={
              "flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded font-label text-label-lg transition-colors " +
              (route === "employees"
                ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container")
            }
          >
            <span className={"material-symbols-outlined text-[18px]"}>
              {"engineering"}
            </span>
            <span className={"font-label text-label-lg"}>{"Employees"}</span>
          </a>
        </div>
        <div className={"flex flex-col gap-gutter-xs"}>
          <span
            className={
              "px-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
            }
          >
            {"Business"}
          </span>
          <a
            aria-current={route === "finance" ? "page" : undefined}
            href={"#finance"}
            className={
              "flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded font-label text-label-lg transition-colors " +
              (route === "finance"
                ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container")
            }
          >
            <span className={"material-symbols-outlined text-[18px]"}>
              {"account_balance_wallet"}
            </span>
            <span className={"font-label text-label-lg"}>{"Finance"}</span>
          </a>
          <a
            aria-current={route === "crm-marketing" ? "page" : undefined}
            href={"#crm-marketing"}
            className={
              "flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded font-label text-label-lg transition-colors " +
              (route === "crm-marketing"
                ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container")
            }
          >
            <span className={"material-symbols-outlined text-[18px]"}>
              {"campaign"}
            </span>
            <span className={"font-label text-label-lg"}>
              {"CRM & Marketing"}
            </span>
          </a>
          <a
            aria-current={route === "reports" ? "page" : undefined}
            href={"#reports"}
            className={
              "flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded font-label text-label-lg transition-colors " +
              (route === "reports"
                ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container")
            }
          >
            <span className={"material-symbols-outlined text-[18px]"}>
              {"bar_chart"}
            </span>
            <span className={"font-label text-label-lg"}>{"Reports"}</span>
          </a>
          <a
            aria-current={route === "settings" ? "page" : undefined}
            href={"#settings"}
            className={
              "flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded font-label text-label-lg transition-colors " +
              (route === "settings"
                ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container")
            }
          >
            <span className={"material-symbols-outlined text-[18px]"}>
              {"settings"}
            </span>
            <span className={"font-label text-label-lg"}>{"Settings"}</span>
          </a>
        </div>
        <button
          type="button"
          onClick={() => (location.href = "/")}
          className="flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded text-light-primary dark:text-dark-primary font-label text-label-lg border border-light-outline-variant"
        >
          <span className="material-symbols-outlined text-[18px]">person</span>
          Website
        </button>
        {[
          ["work", "photo_library", "Portfolio"],
          ["customize", "palette", "Customize"],
          ["inbox", "inbox", "Client inbox"],
          ["records","database","Workshop records"],
          ["access","manage_accounts","Users & workshops"],
          ["account","person","My account"],
        ].filter(([id])=> !["work","customize"].includes(id)||role==="super_admin").filter(([id])=>id!=="access"||["super_admin","store_admin"].includes(role)).map(([id, icon, text]) => (
          <a
            key={id}
            aria-label={text}
            href={"#" + id}
            className={
              "flex items-center gap-gutter-sm p-gutter-sm rounded " +
              (route === id ? "bg-light-primary text-light-on-primary" : "")
            }
          >
            <span className="material-symbols-outlined text-[18px]">
              {icon}
            </span>
            {text}
          </a>
        ))}
        <button
          onClick={signOut}
        >
          Sign out
        </button>
      </nav>

      <div
        className={
          "p-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant shrink-0"
        }
      >
        <div
          className={
            "rounded bg-light-surface-container-low dark:bg-dark-surface-container p-gutter-sm flex items-center gap-gutter-sm"
          }
        >
          <span
            className={
              "w-2 h-2 rounded-full bg-light-success dark:bg-dark-success shrink-0"
            }
          />
          <div className={"min-w-0"}>
            <p
              className={
                "font-label text-label-lg text-light-on-surface dark:text-dark-on-surface leading-tight"
              }
            >
              {"Exotic Car Care"}
            </p>
            <p
              className={
                "font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
              }
            >
              {"Local workshop"}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
export function MobileMenu({ route }) {
  const role=useAdmin()?.session.role;
  return (
    <dialog
      id={"mobile-nav-drawer"}
      aria-labelledby={"mobile-nav-title"}
      className={
        "m-0 mr-auto h-full max-h-none w-72 border-r border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface p-0 shadow-xl backdrop:bg-light-scrim/50"
      }
    >
      <header
        className={
          "h-16 flex items-center justify-between px-gutter-lg border-b border-light-outline-variant dark:border-dark-outline-variant"
        }
      >
        <span
          id={"mobile-nav-title"}
          className={"font-headline text-headline-sm"}
        >
          <img className="h-12 w-28 object-cover" src="/exotic-transparent.png" alt="Exotic Car Care"/>
        </span>
        <button
          type={"button"}
          onClick={(event) =>
            document.getElementById("mobile-nav-drawer").close()
          }
          aria-label={"Close navigation"}
          className={
            "p-1 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant"
          }
        >
          <span className={"material-symbols-outlined text-[20px]"}>
            {"close"}
          </span>
        </button>
      </header>
      <nav className={"p-gutter-md flex flex-col gap-gutter-xs"}>
        <StoreControl />
        <a
          aria-current={route === "dashboard" ? "page" : undefined}
          href={"#dashboard"}
          onClick={(event) =>
            document.getElementById("mobile-nav-drawer").close()
          }
          className={
            "flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded font-label text-label-lg transition-colors " +
            (route === "dashboard"
              ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
              : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container")
          }
        >
          {"Dashboard"}
        </a>
        <a
          aria-current={route === "bookings" ? "page" : undefined}
          href={"#bookings"}
          onClick={(event) =>
            document.getElementById("mobile-nav-drawer").close()
          }
          className={
            "flex items-center justify-between gap-gutter-sm px-gutter-sm py-gutter-sm rounded font-label text-label-lg transition-colors " +
            (route === "bookings"
              ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
              : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container")
          }
        >
          {"Bookings"}
        </a>
        <a
          aria-current={route === "customers" ? "page" : undefined}
          href={"#customers"}
          onClick={(event) =>
            document.getElementById("mobile-nav-drawer").close()
          }
          className={
            "flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded font-label text-label-lg transition-colors " +
            (route === "customers"
              ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
              : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container")
          }
        >
          {"Customers"}
        </a>
        <a
          aria-current={route === "vehicles" ? "page" : undefined}
          href={"#vehicles"}
          onClick={(event) =>
            document.getElementById("mobile-nav-drawer").close()
          }
          className={
            "flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded font-label text-label-lg transition-colors " +
            (route === "vehicles"
              ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
              : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container")
          }
        >
          {"Vehicles"}
        </a>
        <a
          aria-current={route === "workshop-jobs" ? "page" : undefined}
          href={"#workshop-jobs"}
          onClick={(event) =>
            document.getElementById("mobile-nav-drawer").close()
          }
          className={
            "flex items-center justify-between gap-gutter-sm px-gutter-sm py-gutter-sm rounded font-label text-label-lg transition-colors " +
            (route === "workshop-jobs"
              ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
              : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container")
          }
        >
          {"Workshop Jobs"}
        </a>
        <a
          aria-current={route === "home-services" ? "page" : undefined}
          href={"#home-services"}
          onClick={(event) =>
            document.getElementById("mobile-nav-drawer").close()
          }
          className={
            "flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded font-label text-label-lg transition-colors " +
            (route === "home-services"
              ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
              : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container")
          }
        >
          {"Home Services"}
        </a>
        <a
          aria-current={route === "pickup-delivery" ? "page" : undefined}
          href={"#pickup-delivery"}
          onClick={(event) =>
            document.getElementById("mobile-nav-drawer").close()
          }
          className={
            "flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded font-label text-label-lg transition-colors " +
            (route === "pickup-delivery"
              ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
              : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container")
          }
        >
          {"Pickup & Delivery"}
        </a>
        <a
          aria-current={route === "inventory" ? "page" : undefined}
          href={"#inventory"}
          onClick={(event) =>
            document.getElementById("mobile-nav-drawer").close()
          }
          className={
            "flex items-center justify-between gap-gutter-sm px-gutter-sm py-gutter-sm rounded font-label text-label-lg transition-colors " +
            (route === "inventory"
              ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
              : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container")
          }
        >
          {"Inventory"}
        </a>
        <a
          aria-current={route === "employees" ? "page" : undefined}
          href={"#employees"}
          onClick={(event) =>
            document.getElementById("mobile-nav-drawer").close()
          }
          className={
            "flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded font-label text-label-lg transition-colors " +
            (route === "employees"
              ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
              : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container")
          }
        >
          {"Employees"}
        </a>
        <a
          aria-current={route === "finance" ? "page" : undefined}
          href={"#finance"}
          onClick={(event) =>
            document.getElementById("mobile-nav-drawer").close()
          }
          className={
            "flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded font-label text-label-lg transition-colors " +
            (route === "finance"
              ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
              : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container")
          }
        >
          {"Finance"}
        </a>
        <a
          aria-current={route === "crm-marketing" ? "page" : undefined}
          href={"#crm-marketing"}
          onClick={(event) =>
            document.getElementById("mobile-nav-drawer").close()
          }
          className={
            "flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded font-label text-label-lg transition-colors " +
            (route === "crm-marketing"
              ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
              : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container")
          }
        >
          {"CRM & Marketing"}
        </a>
        <a
          aria-current={route === "reports" ? "page" : undefined}
          href={"#reports"}
          onClick={(event) =>
            document.getElementById("mobile-nav-drawer").close()
          }
          className={
            "flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded font-label text-label-lg transition-colors " +
            (route === "reports"
              ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
              : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container")
          }
        >
          {"Reports"}
        </a>
        <a
          aria-current={route === "settings" ? "page" : undefined}
          href={"#settings"}
          onClick={(event) =>
            document.getElementById("mobile-nav-drawer").close()
          }
          className={
            "flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded font-label text-label-lg transition-colors " +
            (route === "settings"
              ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
              : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container")
          }
        >
          {"Settings"}
        </a>
        <button
          type="button"
          onClick={() => (location.href = "/")}
          className="flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded text-light-primary dark:text-dark-primary font-label text-label-lg border border-light-outline-variant"
        >
          <span className="material-symbols-outlined text-[18px]">person</span>
          Website
        </button>
        {[
          ["work", "photo_library", "Portfolio"],
          ["customize", "palette", "Customize"],
          ["inbox", "inbox", "Client inbox"],
          ["records","database","Workshop records"],
          ["access","manage_accounts","Users & workshops"],
          ["account","person","My account"],
        ].filter(([id])=> !["work","customize"].includes(id)||role==="super_admin").filter(([id])=>id!=="access"||["super_admin","store_admin"].includes(role)).map(([id, icon, text]) => (
          <a
            key={id}
            aria-label={text}
            href={"#" + id}
            className={
              "flex items-center gap-gutter-sm p-gutter-sm rounded " +
              (route === id ? "bg-light-primary text-light-on-primary" : "")
            }
          >
            <span className="material-symbols-outlined text-[18px]">
              {icon}
            </span>
            {text}
          </a>
        ))}
        <button
          onClick={signOut}
        >
          Sign out
        </button>
      </nav>
    </dialog>
  );
}
