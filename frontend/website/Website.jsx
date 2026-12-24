import React, { useRef, useState } from "react";
import { useWebsiteMotion } from "./useWebsiteMotion";
import { useInertialScroll } from "./useInertialScroll";
import { PasswordRecovery } from "../shared/Passwords";
import { api } from "../shared/api";
import "./site.css";
import { Dropdown, Vehicles, Reviews, Questions } from "./HomeSections";
export const pages = {
  home: "Home",
  about: "Our Workshop",
  services: "Services",
  packages: "Service Packages",
  doorstep: "Home Services",
  pickup: "Pickup & Delivery",
  portfolio: "Portfolio",
  contact: "Get in Touch",
};
const heroes = {
  portfolio: [
    "Our portfolio",
    "Inside Our|Workshop",
    "Explore our latest repairs, detailing and restoration work.",
    "service",
    475,
    51,
    283,
  ],
  about: [
    "About Exotic Car Care",
    "The People Behind|Your Car Care",
    "A modern automotive workshop delivering reliable, high-quality car care with a customer-first approach.",
    "about",
    405,
    52,
    307,
  ],
  services: [
    "Our services",
    "Repairs &|Maintenance",
    "From routine maintenance to specialized repairs, we offer a full range of automotive services to keep your car in peak condition.",
    "service",
    475,
    51,
    283,
  ],
  packages: [
    "Service packages",
    "Car Care|Packages",
    "Flexible and cost-effective packages for routine care, protection and peak performance.",
    "service-pakage",
    422,
    54,
    311,
  ],
  doorstep: [
    "Home services",
    "Workshop Care|at Your Doorstep",
    "Enjoy expert automotive services at your home or office — convenient, reliable and hassle-free.",
    "home-service",
    490,
    50,
    346,
  ],
  pickup: [
    "Pickup & delivery",
    "Your Car, Collected|and Returned",
    "We collect your car, service it at our workshop and return it to your preferred location.",
    "pickup-delivery",
    401,
    51,
    338,
  ],
  contact: [
    "Exotic Car Care · Karachi",
    "Get in|Touch",
    "Have a question, need a service, or want to book an appointment? We’re here to help.",
    "contact",
    447,
    51,
    282,
  ],
};
import { photo } from "../shared/photo";
import {
  defaultWhatsapp,
  pics,
  icons,
  initialSite,
  choices as serviceNames,
} from "../shared/catalog";
import Gallery from "./Gallery";
import ServiceDetail from "./ServiceDetail";
import { serviceSlug, serviceLink } from "../shared/serviceDetails.mjs";
function I({ n }) {
  return (
    <span aria-hidden="true" className="material-symbols-outlined">
      {n}
    </span>
  );
}
function Photo({ box, alt = "" }) {
  const [file, x, y, w, h] = box;
  return (
    <div
      className="af-photo"
      role={alt ? "img" : undefined}
      aria-label={alt || undefined}
      style={{
        aspectRatio: w + "/" + h,
        backgroundImage: "url(/photos/" + file + ".webp)",
        backgroundSize: 102400 / w + "% " + 153600 / h + "%",
        backgroundPosition:
          (100 * x) / (1024 - w) + "% " + (100 * y) / (1536 - h) + "%",
      }}
    />
  );
}
function BrandedPhoto({ name, alt }) {
  return (
    <div className={"af-photo branded-photo branded-" + name}>
      <img alt={alt} {...photo(name)} />
    </div>
  );
}
function Brand() {
  return (
    <a className="ecc-logo" href="/">
      <img src="/exotic-transparent.png" alt="Exotic Car Care" />
    </a>
  );
}
function Features({
  items = [
    "Certified Technicians",
    "Genuine Parts",
    "On-Time Service",
    "Customer Focused",
  ],
}) {
  return (
    <div className="af-wrap af-features">
      {items.map((t, i) => (
        <div key={t}>
          <I n={["verified_user", "settings", "schedule", "star"][i]} />
          {t}
        </div>
      ))}
    </div>
  );
}
function Steps({ id }) {
  const steps =
    id === "pickup"
      ? [
          "Book a Service",
          "We Pick Up",
          "Service at Workshop",
          "We Deliver Back",
        ]
      : id === "doorstep"
        ? [
            "Book a Service",
            "We Come to You",
            "Service & Check",
            "You’re All Set",
          ]
        : [
            "Book a Service",
            "We Inspect & Plan",
            "Service & Care",
            "Pick Up or Deliver",
          ];
  return (
    <section className="af-wrap" id="steps">
      <sup>How it works</sup>
      <h2>
        {id === "doorstep" ? "Home service" : "From booking to"}{" "}
        <em>{id === "doorstep" ? "in four steps" : "handover"}</em>
      </h2>
      <div className="af-steps">
        {steps.map((s, i) => (
          <article key={s}>
            <I
              n={
                ["calendar_today", "directions_car", "build", "check_circle"][i]
              }
            />
            <div>
              <h3>{s}</h3>
              <p>
                {
                  [
                    "Choose a service, date and time.",
                    id === "pickup"
                      ? "We collect your car from your location."
                      : id === "doorstep"
                        ? "Our technician arrives at your location."
                        : "We check your car and share an estimate.",
                    "Our technicians carry out the agreed work.",
                    id === "doorstep"
                      ? "Your vehicle is ready to drive."
                      : "Collect your car or have it delivered.",
                  ][i]
                }
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
function Contact({ site, choices, serviceError, session }) {
  const [msg, set] = useState("");
  async function submit(e) {
    e.preventDefault();
    const f = e.currentTarget;
    try {
      await api("contact", Object.fromEntries(new FormData(f)));
      f.reset();
      set("Your message was received by Exotic Car Care.");
    } catch (err) {
      set(err.message);
    }
  }
  return (
    <>
      <section className="af-wrap af-split">
        <div>
          <sup>Send us a message</sup>
          <h2>
            Ask our <em>service team</em>
          </h2>
          <p>Fill out the form and our team will get back to you.</p>
          <form onSubmit={submit}>
            <input
              name="name"
              aria-label="Your name"
              placeholder="Your Name"
              required
            />
            <input
              name="email"
              aria-label="Email"
              type="email"
              placeholder="Your Email"
              required
            />
            <input
              name="phone"
              aria-label="Phone"
              type="tel"
              placeholder="Phone Number"
              required
            />
            <select name="service" aria-label="Service" required>
              <option value="">Select Service</option>
              {choices.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <select name="storeId" aria-label="Workshop" defaultValue={session.storeId||"main"}>
              {(session.stores||[{id:"main",name:"Main Workshop"}]).map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <textarea
              name="message"
              aria-label="Message"
              required
              rows="4"
              maxLength="2000"
              placeholder="Your Message"
            />
            <button className="af-btn">Send Message ↗</button>
            <p role="status">{msg || serviceError}</p>
          </form>
        </div>
        <div className="af-contacts">
          {[
            ["call", "Call Us", site.phone, "tel:" + site.phone],
            ["mail", "Email Us", site.email, "mailto:" + site.email],
            ["location_on", "Visit Us", site.address],
            ["schedule", "Working Hours", site.hours],
          ].map(([icon, t, d, url]) => (
            <article key={t}>
              <I n={icon} />
              <div>
                <h3>{t}</h3>
                <a href={url}>{d}</a>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="af-wrap af-split">
        <BrandedPhoto name="engine" alt="Toyota engine inspection" />
        <div>
          <sup>Our location</sup>
          <h2>
            Visit our <em>workshop</em>
          </h2>
          <p>Exotic Car Care Service Center · {site.address}</p>
          <a
            className="af-btn af-outline"
            href={
              "https://www.google.com/maps/search/?api=1&query=" +
              encodeURIComponent(site.address)
            }
          >
            Get Directions ↗
          </a>
        </div>
      </section>
    </>
  );
}
export default function Website({ route, session, authenticate, logout, serviceError }) {
  const websiteRef = useRef(null);
  useWebsiteMotion(websiteRef, route);
  useInertialScroll(websiteRef, route);
  const site = session.site || initialSite;
  const whatsappNumber=String(site.whatsapp||defaultWhatsapp).replace(/\D/g,"");
  const choices = serviceNames(site),
    plans = site.plans;
  const list = site.services.filter((s) => s.enabled && !s.home),
    onsite = site.services.filter((s) => s.enabled && s.home);
  const [menu, setMenu] = useState(false),
    [error, setError] = useState(""),
    [compare, setCompare] = useState(false);
  const home = route === "home",
    about = route === "about",
    door = route === "doorstep",
    pickup = route === "pickup",
    pack = route === "packages",
    service = route === "services",
    contact = route === "contact",
    register = route === "register",
    auth = register || route === "login" || route === "reset-password";
  const detailRoute = route.startsWith("service/");
  let slug = "";
  if (detailRoute) { try { slug = decodeURIComponent(route.slice(8)); } catch {} }
  const selectedService = detailRoute && site.services.find(s => s.enabled && serviceSlug(s) === slug);
  React.useEffect(() => { if (selectedService) document.title = selectedService.name + " — Exotic Car Care"; }, [selectedService]);
  const hero = heroes[route],
    account = "client";
  const links = Object.entries(pages)
    .filter(([k]) => k !== "packages")
    .map(([k, v]) => (
      <a
        key={k}
        href={"#" + k}
        aria-current={route === k ? "page" : undefined}
        onClick={() => setMenu(false)}
      >
        {v}
      </a>
    ));
  const book = (
    choice = "",
    mode = door ? "Home service" : pickup ? "Pickup & delivery" : "Workshop",
  ) => {
    sessionStorage.setItem(
      "af-intent",
      JSON.stringify({ service: choice || undefined, mode }),
    );
    location.hash = "client/bookings";
  };
  const action = (label = "Book Appointment") => (
    <button className="af-btn" onClick={() => book()}>
      {label}
      <I n="north_east" />
    </button>
  );
  async function submit(e) {
    e.preventDefault();
    try {
      const u = await api(
        register ? "register" : "login",
        Object.fromEntries(new FormData(e.currentTarget)),
      );
      authenticate(u);
      location.hash = sessionStorage.getItem("af-intent") ? "client/bookings" : "client";
    } catch (err) {
      setError(err.message);
    }
  }
  return (
    <div ref={websiteRef} className={"af " + (home ? "af-home" : "")}>
      <>
          <header>
            <div className="af-wrap af-bar">
              <Brand />
              <nav className={menu ? "open" : ""}>
                {links.map((link) =>
                  link.key === "doorstep" ? null : link.key === "services" ? (
                    <Dropdown key="services" active={service || door || detailRoute} />
                  ) : (
                    link
                  ),
                )}
              </nav>
              <div className="af-buttons">
                {session.email ? (
                  <Dropdown
                    account={session.data.profile.name}
                    logout={logout}
                    onOpen={() => setMenu(false)}
                  />
                ) : (
                  <a className="af-btn af-outline" href="#login">
                    <I n="person" />
                    Login
                  </a>
                )}
                {action()}
                <button
                  className="af-menu"
                  aria-label="Menu"
                  onClick={() => setMenu(!menu)}
                >
                  <I n={menu ? "close" : "menu"} />
                </button>
              </div>
            </div>
          </header>
          {site.announcement && (
            <div className="ecc-notice">{site.announcement}</div>
          )}
      </>
      {detailRoute ? <ServiceDetail service={selectedService} site={site} book={book} serviceError={serviceError}/> : auth ? (
        <section className="af-wrap af-auth">
          <div>
            <sup>
              Exotic Car Care · Client Portal
            </sup>
            <h1>
              {register ? "Create account" : "Client sign in"}
            </h1>
            <form onSubmit={submit}>
              {register && (
                <input
                  required
                  name="name"
                  placeholder="Full name"
                  aria-label="Full name"
                  maxLength="70"
                />
              )}
              {register&&<select name="storeId" aria-label="Choose your workshop" defaultValue="main" required>
                {(session.stores||[{id:"main",name:"Main Workshop"}]).map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
              </select>}
              <input
                type="email"
                required
                name="email"
                placeholder="Email address"
                aria-label="Email address"
                autoComplete="username"
              />
              <input
                required
                name="password"
                type="password"
                minLength="8"
                maxLength="128"
                placeholder="Password (8+ characters)"
                aria-label="Password"
                autoComplete={register ? "new-password" : "current-password"}
              />
              <p role="alert">{error || serviceError}</p>
              <button className="af-btn">
                {register ? "Create account" : "Sign in"} ↗
              </button>
            </form>
            {!register&&<PasswordRecovery />}
            <a href={register ? "#login" : "#register"}>
              {register ? "Already registered? Sign in" : "New to Exotic Car Care? Create an account"}
            </a>
          </div>
          <BrandedPhoto name="mechanic" alt="Exotic Car Care technician" />
        </section>
      ) : (
        <>
          <div key={route} className={"af-hero " + (home || about ? "light" : "")}>
            {home ? (
              <img
                {...photo("pakistan")}
                fetchPriority="high"
                alt="Toyota Prado and Hilux Vigo at the workshop"
              />
            ) : about || door || pickup ? (
              <BrandedPhoto
                name={about ? "mechanic" : door ? "van" : "recovery"}
                alt={hero[0]}
              />
            ) : (
              <BrandedPhoto name={service ? "engine" : pack ? "fortuner" : contact ? "corolla" : "civic"} alt={hero[0]} />
            )}
            <div className="af-wrap">
              <sup>{home ? "Exotic Car Care · Karachi" : hero[0]}</sup>
              <h1>
                {home ? (
                  <>
                    Expert Car Care
                    <br />
                    <em>for Karachi</em>
                  </>
                ) : (
                  <>
                    {hero[1].split("|")[0]}
                    <br />
                    <em>{hero[1].split("|")[1]}</em>
                  </>
                )}
              </h1>
              <p>
                {home
                  ? "From a routine oil change to a full engine inspection, book care for your car, SUV or pickup."
                  : hero[2]}
              </p>
              <div className="af-buttons">
                {action(
                  door
                    ? "Book Home Service"
                    : pickup
                      ? "Book Pickup & Delivery"
                      : pack
                        ? "Book a Package"
                        : undefined,
                )}
                {home && (
                  <a className="af-btn af-white" href="#about">
                    <I n="garage" />
                    Our Workshop
                  </a>
                )}
                {contact && (
                  <a className="af-btn af-outline" href={"tel:" + site.phone}>
                    <I n="call" />
                    Call Us
                  </a>
                )}
                {(door || pickup || pack) && (
                  <button
                    className="af-btn af-outline"
                    onClick={() =>
                      document
                        .getElementById(pack ? "plans" : "steps")
                        .scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })
                    }
                  >
                    <I n="play_circle" />
                    How It Works
                  </button>
                )}
              </div>
            </div>
          </div>
          {(home || pickup || door) && (
            <Features
              items={
                pickup
                  ? [
                      "Doorstep Pickup & Delivery",
                      "Safe Transport",
                      "On-Time Service",
                      "Professional Handling",
                    ]
                  : door
                    ? [
                        "At Your Location",
                        "Certified Technicians",
                        "Save Time",
                        "Professional Care",
                      ]
                    : undefined
              }
            />
          )}
          {(home || service || door) && (
            <section className="af-wrap">
              <sup>{door ? "Our on-site services" : "Our services"}</sup>
              <div className="af-line">
                <h2>
                  {door ? "Services at" : "Care for"}{" "}
                  <em>{door ? "your location" : "your vehicle"}</em>
                </h2>
                {home && <a href="#services">View All Services ↗</a>}
              </div>
              <div
                className={
                  "af-cards " + (service ? "wide" : door ? "five" : "")
                }
              >
                {(door ? onsite : home ? list.slice(0, 6) : list).map(
                  entry => { const {name:s, image:i, description}=entry; return (
                    <a key={s} href={serviceLink(entry)} aria-label={"View details: "+s}>
                      {entry.heroImage ? <img src={entry.heroImage} alt="" loading="lazy"/> : i < 0 ? (
                        <img loading="lazy" src="/images/exotic/swift-m.webp" alt="" />
                      ) : door ? (
                        <Photo
                          box={["home-service", 41 + i * 195, 521, 177, 101]}
                        />
                      ) : [0,6,8].includes(i) ? (
                        <img loading="lazy" src={i === 6 ? "/images/exotic/wash-m.webp" : "/images/exotic/engine-m.webp"} alt={s} />
                      ) : i < 6 ? (
                        <img
                          src={"/images/services/" + pics[i] + ".webp"}
                          alt=""
                        />
                      ) : (
                        <Photo
                          box={[
                            "service",
                            [45, 375, 690][i - 6],
                            749,
                            120,
                            130,
                          ]}
                        />
                      )}
                      <div>
                        <I
                          n={
                            door
                              ? [
                                  "oil_barrel",
                                  "auto_awesome",
                                  "battery_charging_full",
                                  "ac_unit",
                                  "tire_repair",
                                ][i]
                              : icons[i] || "build"
                          }
                        />
                        <h3>{s}</h3>
                        {!home && <><p>{description}</p><span className="sd-service-link">View details ↗</span></>}
                      </div>
                    </a>
                  ); },
                )}
              </div>
            </section>
          )}
          {home && <Vehicles book={book} />}
          {(home || pickup || door || service) && <Steps id={route} />}
          {home && (
            <>
              <section className="af-wrap af-banner">
                <sup>Flexible & affordable</sup>
                <h2>
                  Routine care
                  <br />
                  <em>and protection</em>
                </h2>
                <p>
                  Curated packages for routine care,
                  <br />
                  protection and long-term performance.
                </p>
                <a className="af-btn" href="#packages">
                  View Packages ↗
                </a>
              </section>
            </>
          )}
          {about && (
            <>
              <section className="af-wrap af-split">
                <BrandedPhoto name="workshop" alt="Exotic Car Care workshop" />
                <div>
                  <sup>Our story</sup>
                  <h2>
                    Our workshop <em>in Karachi</em>
                  </h2>
                  <p>
                    Exotic Car Care was created with a simple goal — to offer
                    complete, professional and hassle-free automotive care under
                    one roof.
                  </p>
                  <p>
                    Our team combines hands-on experience with modern equipment
                    to keep your vehicle performing at its best.
                  </p>
                </div>
              </section>
              <section className="af-wrap af-pair">
                <div>
                  <h3>Our Mission</h3>
                  <p>
                    Provide clear estimates and reliable service that keeps
                    every vehicle safe and road-ready.
                  </p>
                </div>
                <div>
                  <h3>Our Vision</h3>
                  <p>
                    Earn lasting trust through consistent workmanship and
                    personal care.
                  </p>
                </div>
              </section>
              <section className="af-wrap">
                <sup>Why choose Exotic Car Care</sup>
                <h2>
                  What to <em>expect</em>
                </h2>
                <Features
                  items={[
                    "Expert Technicians",
                    "Quality Parts",
                    "On-Time Service",
                    "Complete Support",
                  ]}
                />
              </section>
            </>
          )}
          {(about || door || pickup) && (
            <section className="af-wrap af-split">
              {about ? (
                <BrandedPhoto name="engine" alt="Toyota engine inspection" />
              ) : (
                <BrandedPhoto
                  name={door ? "polish" : "inspection"}
                  alt={door ? "On-site detailing" : "Vehicle inspection"}
                />
              )}
              <div>
                <sup>
                  {about ? "Our facility" : "Why choose Exotic Car Care"}
                </sup>
                <h2>
                  {about ? "Inside our" : door ? "Car care" : "Collection and"}{" "}
                  <em>
                    {about ? "service bays" : door ? "at home" : "return"}
                  </em>
                </h2>
                {about ? (
                  <p>
                    Our organized service bays and diagnostic tools help
                    technicians identify faults, plan repairs and check the
                    finished work.
                  </p>
                ) : (
                  (door
                    ? [
                        "Experienced technicians",
                        "Professional tools and genuine products",
                        "Flexible scheduling at home or the office",
                        "A clean workspace after every visit",
                      ]
                    : [
                        "Save time and avoid workshop visits",
                        "Professional vehicle handling",
                        "Service updates in your portal",
                        "Flexible pickup and delivery slots",
                      ]
                  ).map((t) => (
                    <p key={t}>
                      <em>✓　</em>
                      {t}
                    </p>
                  ))
                )}
              </div>
            </section>
          )}
          {service && (
            <section className="af-wrap af-pair">
              <div>
                <sup>Beyond the workshop</sup>
                <h2>
                  Service on <em>your terms</em>
                </h2>
              </div>
              <div className="af-buttons">
                <a className="af-btn" href="#doorstep">
                  Home Services ↗
                </a>
                <a className="af-btn af-outline" href="#pickup">
                  Pickup & Delivery ↗
                </a>
              </div>
            </section>
          )}
          {pack && (
            <>
              <section id="plans" className="af-wrap">
                <sup>Our packages</sup>
                <h2>
                  Compare <em>care packages</em>
                </h2>
                <div className="af-plans">
                  {plans.map(([name, price, desc, ...items], i) => (
                    <article key={name}>
                      <Photo
                        box={[
                          "service-pakage",
                          [42, 364, 691][i],
                          518,
                          289,
                          110,
                        ]}
                      />
                      <div>
                        <h2>{name}</h2>
                        <p>{desc}</p>
                        {items.map((t) => (
                          <p key={t}>
                            <em>✓　</em>
                            {t}
                          </p>
                        ))}
                        <h3>
                          From <em>PKR {price}</em>
                        </h3>
                        <button
                          className={"af-btn " + (i === 1 ? "" : "af-outline")}
                          onClick={() => book(name)}
                        >
                          Select Package ↗
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
              <Features />
              <section className="af-wrap af-pair">
                <h2>
                  What’s <em>included?</em>
                </h2>
                <button className="af-btn" onClick={() => setCompare(!compare)}>
                  {compare ? "Hide comparison" : "Compare Packages"}
                </button>
                {compare && (
                  <p>
                    {plans
                      .map((p) => p[0] + " · PKR " + p[1] + " — " + p[2])
                      .join(" / ")}
                  </p>
                )}
              </section>
            </>
          )}
          {contact && <Contact site={site} choices={choices} serviceError={serviceError} session={session} />}
          {(route === "portfolio" ||
            (home && site.work.some((w) => w.visible))) && (
            <Gallery work={site.work.filter((w) => w.visible)} home={home} serviceError={route === "portfolio" ? serviceError : ""} />
          )}
          {home && (
            <>
              <Reviews items={site.reviews} />
              <Questions />
            </>
          )}
          <section className="af-cta">
            <div className="af-wrap af-line">
              <div>
                <h2>
                  Schedule your{" "}
                  <em>
                    {door ? "home service" : pickup ? "pickup" : "next service"}
                  </em>
                </h2>
                <p>Choose a service and a time that works for you.</p>
              </div>
              {action(
                door
                  ? "Book Home Service"
                  : pickup
                    ? "Book Pickup & Delivery"
                    : undefined,
              )}
            </div>
          </section>
        </>
      )}
      <footer>
          <div className="af-wrap">
            <div className="af-foot">
              <div>
                <Brand />
                <p>
                  Complete automotive care, from routine maintenance to expert
                  repairs. All under one roof.
                </p>
              </div>
              <div>
                <b>Quick Links</b>
                {links}
              </div>
              <div>
                <b>Our Services</b>
                {list.slice(0, 6).map(s => (
                  <a key={s.name} href={serviceLink(s)}>
                    {s.name}
                  </a>
                ))}
              </div>
              <div>
                <b>Support</b>
                <a href="#contact">Get in Touch</a>
                <button onClick={() => book()}>Book Appointment</button>
                <a href="#pickup">Pickup & Delivery</a>
                <a href="#doorstep">Home Services</a>
                <a href={session.email ? "#" + account : "#login"}>
                  {session.email ? "My account" : "Login / Register"}
                </a>
              </div>
              <div>
                <b>Contact Information</b>
                <p>{site.address}</p>
                <a href={"tel:" + site.phone}>{site.phone}</a>
                <a href={"mailto:" + site.email}>{site.email}</a>
                <p>{site.hours}</p>
                {site.whatsapp && (
                  <a href={"https://wa.me/" + site.whatsapp.replace(/\D/g, "")}>
                    WhatsApp ↗
                  </a>
                )}
              </div>
            </div>
            <div className="af-line">
              © 2026 Exotic Car Care. All rights reserved.
            </div>
          </div>
      </footer>
      {!auth && /^[1-9]\d{7,14}$/.test(whatsappNumber) && (
        <a className="ecc-whatsapp-float" href={"https://wa.me/"+whatsappNumber+"?text="+encodeURIComponent("Hi Exotic Car Care, I would like to ask about your services.")} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp">
          <svg width="32" height="32" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="none" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z"/>
            <path fill="#fff" d="M9 7.5c.3 0 .5 0 .7.5l.8 1.9c.1.2 0 .4-.1.6l-.6.7c.8 1.5 1.9 2.6 3.5 3.3l.6-.8c.2-.2.4-.3.6-.2l1.9.9c.3.1.4.3.4.5 0 1-.9 1.9-2 2-1.2.1-3-.5-4.7-2-1.7-1.6-2.7-3.4-2.6-4.7.1-1.1.6-2.7 1.5-2.7z"/>
          </svg>
        </a>
      )}
    </div>
  );
}
