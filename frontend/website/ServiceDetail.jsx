import React from "react";
import { lines, serviceDetail, serviceLink } from "../shared/serviceDetails.mjs";
import "./service-detail.css";
const Icon = ({name}) => <span className="material-symbols-outlined" aria-hidden="true">{name}</span>;
export default function ServiceDetail({service, site, book, serviceError}) {
  if (!service) return <main className="af-wrap sd-missing"><Icon name="search" /><h1>Service not found</h1><p>{serviceError ? "The service is temporarily unavailable. Custom services may not be available right now." : "This service may have been removed or is no longer available."}</p><a className="af-btn" href="#services">Explore services <Icon name="arrow_forward"/></a></main>;
  const d = serviceDetail(service);
  const category = service.home ? "Home services" : "Workshop services";
  const bookThis = () => book(service.name, service.home ? "Home service" : "Workshop");
  const related = site.services.filter(s => s.enabled && s !== service && s.home === service.home).slice(0,3);
  const included = lines(d.included), steps = lines(d.process);
  return <main className="sd-page">
    <section className="sd-hero">
      <img key={d.heroImage} src={d.heroImage} alt="" onError={e=>{e.currentTarget.style.display="none"}} />
      <div className="af-wrap sd-heroinner">
        <div className="sd-crumb"><a href="#home">Home</a><Icon name="chevron_right"/><a href={service.home?"#doorstep":"#services"}>{category}</a><Icon name="chevron_right"/><span>{service.name}</span></div>
        <div className="sd-herocopy">
          <span className="sd-eyebrow"><i/> {category}</span>
          <h1>{service.name}</h1>
          {d.tagline && <p className="sd-tagline">{d.tagline}</p>}
          {service.description && <p>{service.description}</p>}
          <div className="sd-actions"><button className="af-btn" onClick={bookThis}>Book this service <Icon name="north_east"/></button><a href={"tel:"+site.phone} className="af-btn af-outline"><Icon name="call"/> Speak to our team</a></div>
        </div>
      </div>
    </section>
    <div className="sd-facts">
      <div className="af-wrap sd-facts-inner">
        <div><Icon name={service.home?"location_on":"garage"}/><span><small>Service location</small><strong>{service.home?"At your location":"At our workshop"}</strong></span></div>
        <div><Icon name="schedule"/><span><small>Estimated time</small><strong>{d.duration || "Confirmed on assessment"}</strong></span></div>
        <div><Icon name="receipt_long"/><span><small>Pricing</small><strong>{d.price || "Request a quote"}</strong></span></div>
      </div>
    </div>
    <section className="af-wrap sd-overview">
      <div className="sd-overview-copy">
        <span className="sd-section-label">About the service</span>
        <h2>{service.name} <em>at Exotic Car Care</em></h2>
        {d.detailDescription && <p className="sd-description">{d.detailDescription}</p>}
        {included.length > 0 && <><h3>What's included</h3><ul className="sd-included">{included.map((item,i)=><li key={i}><Icon name="check_circle"/>{item}</li>)}</ul></>}
      </div>
      <div className="sd-overview-photo"><img key={d.detailImage} src={d.detailImage} alt={service.name+" service"} loading="lazy" onError={e=>{if(!e.currentTarget.src.endsWith("/images/exotic/workshop.webp")) e.currentTarget.src="/images/exotic/workshop.webp"}}/></div>
    </section>
    {steps.length>0&&<section className="sd-process"><div className="af-wrap">
      <span className="sd-section-label">How it works</span><h2>From booking to <em>completion</em></h2>
      <div className="sd-steps">{steps.map((step,i)=>{const [title,...rest]=step.split("|");return <article key={i}><div className="sd-step-number">{String(i+1).padStart(2,"0")}</div><h3>{title.trim()}</h3>{rest.length>0&&<p>{rest.join("|").trim()}</p>}</article>})}</div>
    </div></section>}
    <section className="sd-book"><div className="af-wrap sd-book-inner"><div><h2>Ready to book <em>{service.name}?</em></h2><p>Choose a convenient appointment or contact our team to discuss your vehicle.</p></div><button className="af-btn" onClick={bookThis}>Book an appointment <Icon name="north_east"/></button></div></section>
    {related.length>0&&<section className="af-wrap sd-related"><div className="sd-related-heading"><h2>Explore other <em>services</em></h2><a href={service.home?"#doorstep":"#services"}>View all services ↗</a></div><div className="sd-related-grid">{related.map(s=><a href={serviceLink(s)} key={serviceLink(s)}><img src={serviceDetail(s).heroImage} alt="" loading="lazy"/><div><h3>{s.name}</h3><Icon name="north_east"/></div><p>{s.description}</p></a>)}</div></section>}
  </main>;
}
