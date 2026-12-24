import React, { useState } from "react";
import { pics } from "../shared/catalog";
import "./overview.css";

const Icon = ({ name }) => (
  <span aria-hidden="true" className="material-symbols-outlined">
    {name}
  </span>
);
export default function Overview({
  cars,
  next,
  upcoming,
  history,
  due,
  site,
  add,
  book,
  record,
  date,
  money,
}) {
  const [selected, setSelected] = useState("");
  const current = cars.find((c) => c.id === selected) || cars[0];
  const booked = cars.find((c) => c.id === next?.car);
  const services = site.services
    .filter((s) => s.enabled && !s.home)
    .slice(0, 4);
  const metrics = [
    ["directions_car", "My vehicles", cars.length, "vehicles"],
    ["calendar_month", "Upcoming bookings", upcoming, "bookings"],
    ["build", "Completed services", history.length, "history"],
    [
      "account_balance_wallet",
      "Balance due",
      due ? money(due) : "PKR 0",
      "payments",
    ],
  ];
  return (
    <div className="garage">
      <div className="g-feature">
        <section className="g-car">
          <div className="g-label">
            <Icon name="garage" />
            My garage
          </div>
          <h2>
            {current
              ? current.year + " " + current.model
              : "Add your first vehicle"}
          </h2>
          {current ? (
            <p>
              <b>{current.plate}</b>
              {Number(current.miles).toLocaleString("en-US")} km
            </p>
          ) : (
            <p>
              Save your car details once for faster bookings and a service
              record for each vehicle.
            </p>
          )}
          <div className="g-buttons">
            {current ? (
              <button onClick={() => book({ car: current.id })}>
                Book this vehicle <Icon name="arrow_forward" />
              </button>
            ) : (
              add
            )}
            {cars.length > 1 && (
              <select
                aria-label="Switch vehicle"
                value={current.id}
                onChange={(e) => setSelected(e.target.value)}
              >
                {cars.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.plate}
                  </option>
                ))}
              </select>
            )}
          </div>
        </section>
        <section className="g-next">
          <div className="g-row">
            <h2>Next appointment</h2>
            <a href="#client/bookings">
              View all <Icon name="arrow_forward" />
            </a>
          </div>
          {next ? (
            <>
              <div className="g-event">
                <div className="g-date">
                  <strong>{next.date.slice(-2)}</strong>
                  {date(next.date).split(" ")[0]}
                </div>
                <div>
                  <h3>{next.service}</h3>
                  <p>
                    {date(next.date)} · {next.time}
                  </p>
                </div>
              </div>
              <p>
                {booked?.model} · {next.mode}
              </p>
              <div className="g-row">
                <span className="g-status">{next.status}</span>
                {next.status === "Requested" ? <button onClick={() => book(next)}>
                  Reschedule <Icon name="edit_calendar" />
                </button> : <a href="#client/bookings">View progress <Icon name="arrow_forward" /></a>}
              </div>
            </>
          ) : (
            <>
              <div className="g-event">
                <div className="g-date">
                  <Icon name="calendar_today" />
                </div>
                <div>
                  <h3>No upcoming visits</h3>
                  <p>Choose a workshop visit, home service or pickup.</p>
                </div>
              </div>
              <button className="g-outline" onClick={() => book()}>
                Schedule a visit <Icon name="arrow_forward" />
              </button>
            </>
          )}
        </section>
      </div>
      <section className="g-metrics" aria-label="Account summary">
        {metrics.map(([icon, label, value, link]) => (
          <a key={link} href={"#client/" + link}>
            <span className="g-icon">
              <Icon name={icon} />
            </span>
            <div>
              <p>{label}</p>
              <strong>{value}</strong>
            </div>
          </a>
        ))}
      </section>
      {services.length > 0 && (
        <section>
          <div className="g-row">
            <h2>Book a service</h2>
            <a href="#services">
              All services <Icon name="arrow_forward" />
            </a>
          </div>
          <div className="g-services">
            {services.map((s) => (
              <button
                key={s.name}
                onClick={() => book({ service: s.name, car: current?.id })}
              >
                <img
                  src={
                    [0,6,8].includes(s.image) ? (s.image === 6 ? "/images/exotic/wash-m.webp" : "/images/exotic/engine-m.webp") : pics[s.image]
                      ? "/images/services/" + pics[s.image] + ".webp"
                      : "/images/exotic/corolla-m.webp"
                  }
                  alt=""
                />
                <span>
                  {s.name}
                  <Icon name="north_east" />
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
      <div className="g-feature">
        <section className="g-next">
          <div className="g-row">
            <h2>Recent service history</h2>
            <a href="#client/history">
              View all <Icon name="arrow_forward" />
            </a>
          </div>
          {history.length ? (
            history.slice(0, 3).map(record)
          ) : (
            <div className="g-event">
              <div className="g-date">
                <Icon name="history" />
              </div>
              <p>
                Completed work and invoices will appear here after your first
                service.
              </p>
            </div>
          )}
        </section>
        <section className="g-next">
          <h2>Workshop support</h2>
          <p>{site.hours}</p>
          <div className="g-buttons">
            <a href={"tel:" + site.phone}>
              <Icon name="call" />
              Call us
            </a>
            <a href={"mailto:" + site.email}>
              <Icon name="mail" />
              Email
            </a>
            {site.whatsapp && (
              <a href={"https://wa.me/" + site.whatsapp.replace(/\D/g, "")}>
                WhatsApp
              </a>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

