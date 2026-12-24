import React, { useEffect, useRef, useState } from "react";
import { vehicleModels } from "../shared/catalog";
import { photo, preloadPhoto } from "../shared/photo";
import "./refresh.css";
function Icon({ name }) {
  return (
    <span className="material-symbols-outlined" aria-hidden="true">
      {name}
    </span>
  );
}
export function Dropdown({ account, logout, active, onOpen }) {
  const [open, set] = useState(false),
    ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    function close(e) {
      if (!ref.current.contains(e.target)) set(false);
    }
    function escape(e) {
      if (e.key === "Escape") {
        set(false);
        ref.current.querySelector("button").focus();
      }
    }
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  const entries = account
    ? [
        ["client", "space_dashboard", "Overview"],
        ["client/vehicles", "directions_car", "My vehicles"],
        ["client/bookings", "calendar_month", "Bookings"],
        ["client/history", "history", "Service history"],
        ["client/payments", "account_balance_wallet", "Payments"],
        ["client/profile", "person", "Profile"],
        ["client/chat", "forum", "Chat with us"],
      ]
    : [
        ["services", "build", "Workshop Services"],
        ["doorstep", "home_repair_service", "Home Services"],
      ];
  return (
    <div
      className={"ecc-drop " + (account ? "user-drop" : "service-drop")}
      ref={ref}
      onPointerEnter={(e) => {
        if (account && e.pointerType === "mouse") {
          onOpen?.();
          set(true);
        }
      }}
      onPointerLeave={(e) => {
        if (account && e.pointerType === "mouse") set(false);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) set(false);
      }}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-label={account ? "Account" : "Services"}
        className={active ? "current" : ""}
        onClick={(e) => {
          if (account && e.nativeEvent.pointerType === "mouse" && open) return;
          if (!open) onOpen?.();
          set(!open);
        }}
      >
        {account ? <Icon name="person" /> : "Services"}
        <Icon name="expand_more" />
      </button>
      {open && (
        <div className="ecc-pop">
          {account && <strong>{account}</strong>}
          {entries.map(([hash, icon, text]) => (
            <a href={"#" + hash} key={hash} onClick={() => set(false)}>
              <Icon name={icon} />
              {text}
            </a>
          ))}
          {account && (
            <button onClick={logout}>
              <Icon name="logout" />
              Log out
            </button>
          )}
        </div>
      )}
    </div>
  );
}
export function Vehicles({ book }) {
  const [index, set] = useState(0);
  const cards = [
    [
      "Toyota Land Cruiser Prado",
      "prado",
      "From suspension checks to engine diagnostics, plan your next service before a long drive.",
    ],
    [
      "Toyota Hilux Vigo",
      "vigo",
      "Give your pickup a thorough check of the brakes, steering and tyres after a heavy work week.",
    ],
    [vehicleModels[2], "fortuner", "Check the brakes, suspension and cooling system before your next family road trip."],
    [vehicleModels[3], "civic", "Keep your Civic comfortable in city traffic with AC checks, wheel alignment and oil changes."],
    [vehicleModels[4], "corolla", "Plan routine oil and filter changes, brake inspections and tyre rotation for daily driving."],
    [vehicleModels[5], "swift", "Keep your Swift ready for the city with a battery test, fluid checks and tyre care."],
  ];
  const [model, image, copy] = cards[index];
  const section = useRef(null);
  useEffect(() => {
    // Fetch the other cars shortly before this section is reached, so a tap changes the photo at once.
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      cards.forEach((card) => preloadPhoto(card[1]));
    }, { rootMargin: "500px" });
    observer.observe(section.current);
    return () => observer.disconnect();
  }, []);
  return (
    <section className="af-wrap local-cars" ref={section}>
      {/* The key replaces the photo at once instead of keeping the previous car while loading. */}
      <img key={image} {...photo(image)} alt={model} loading="lazy" />
      <div>
        <sup>Vehicles we service</sup>
        <h2>
          Built for the roads <em>of Pakistan</em>
        </h2>
        <div className="vehicle-tabs">
          {cards.map(([name], i) => (
            <button
              key={name}
              aria-pressed={i === index}
              onClick={() => set(i)}
            >
              {i === 1 ? "Hilux Vigo" : name.split(" ").at(-1)}
            </button>
          ))}
        </div>
        <h3 key={model} aria-live="polite">{model}</h3>
        <p>{copy}</p>
        <p className="also">
          We also service the {vehicleModels.slice(6, 9).join(", ")} and more.
        </p>
        <button className="af-btn" onClick={() => book()}>
          Book a service <Icon name="north_east" />
        </button>
      </div>
    </section>
  );
}
export function Reviews({ items }) {
  const [start, set] = useState(0);
  const [paused, setPaused] = useState(false);
  if (!items.length) return null;
  const loop = items.length > 1;
  const count = items.length === 2 ? 4 : items.length;
  return (
    <section className="driver-stories">
      <div className="af-wrap">
        <div className="af-line">
          <div>
            <sup>Customer reviews</sup>
            <h2>
              In our drivers’ <em>own words</em>
            </h2>
          </div>
          {loop && <div className="review-arrows">
            <button aria-label={paused ? "Play reviews" : "Pause reviews"} onClick={() => setPaused(!paused)}><Icon name={paused ? "play_arrow" : "pause"} /></button>
            {[-1, 1].map((d) => (
              <button
                key={d}
                aria-label={d < 0 ? "Previous review" : "Next review"}
                onClick={() => set((start + d + items.length) % items.length)}
              >
                <Icon name={d < 0 ? "chevron_left" : "chevron_right"} />
              </button>
            ))}
          </div>}
        </div>
        <div className="review-window">
        <div key={start} className="review-deck" style={{animationDuration: (count * 7) + "s", animationPlayState: paused ? "paused" : undefined, "--count":count}} data-loop={loop}>
          {Array.from({length:loop ? count * 2 : 1}, (_, i) => {
            const r = items[(start + i) % items.length];
            return (
              <article aria-hidden={i >= items.length} className={i % count === 0 ? "featured" : ""} key={r.name + i}>
                <div className="af-line">
                  <Icon name="format_quote" />
                  {r.sample && <small>Sample review</small>}
                </div>
                <blockquote>“{r.text}”</blockquote>
                <div className="review-author">
                  <b>
                    {r.name
                      .trim()
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((s) => s[0])
                      .join("")}
                  </b>
                  <div>
                    <strong>{r.name}</strong>
                    {r.vehicle && <p>{r.vehicle}</p>}
                  </div>
                </div>
              </article>
            );
          })}
        </div></div>
      </div>
    </section>
  );
}
export function Questions() {
  return (
    <section className="af-wrap af-split common-questions">
      <div>
        <sup>Before your visit</sup>
        <h2>
          Planning your <em>first visit?</em>
        </h2>
        <a href="#contact">Get in touch ↗</a>
      </div>
      <div>
        {[
          [
            "How do I request a booking?",
            "Sign in, add your vehicle and select a service, date and time. Your request will appear under Bookings while the workshop reviews it.",
          ],
          [
            "Can I get my car serviced at home?",
            "Choose Home Services from the Services menu to see on-site options. Enter your address when booking.",
          ],
          [
            "Can someone collect my vehicle?",
            "Choose Pickup & Delivery and include the collection address. Contact the workshop to confirm coverage and timing.",
          ],
          [
            "How can I change my booking?",
            "Open Bookings in your account and select Reschedule or Cancel beside an upcoming visit.",
          ],
        ].map(([q, a]) => (
          <details key={q} name="faq">
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
