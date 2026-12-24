import { isSample } from "../shared/samples.mjs";
import React, { useState } from "react";
import { initialSite } from "../shared/catalog";
import { api, request } from "../shared/api";
import { Media } from "../shared/Media";
import { serviceDetail, serviceSlug, serviceLink } from "../shared/serviceDetails.mjs";
export default function Editor({ session, authenticate, portfolio }) {
  const [site, set] = useState(() => {const data=session.site || initialSite; return {...data, services:data.services.map(s=>({...s, slug:serviceSlug(s)}))};}),
    [busy, wait] = useState(false),
    [status, tell] = useState("");
  function update(k, v) {
    set({ ...site, [k]: v });
    tell("Unsaved changes");
  }
  function change(k, i, patch) {
    update(
      k,
      site[k].map((v, j) => (j === i ? { ...v, ...patch } : v)),
    );
  }
  function remove(k, i) {
    if (confirm("Remove this entry? Save changes to apply."))
      update(
        k,
        site[k].filter((_, j) => i !== j),
      );
  }
  function input(label, value, onChange, opts = {}) {
    return (
      <label>
        {label}
        <input
          required
          maxLength={200}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          {...opts}
        />
      </label>
    );
  }
  async function upload(file, i, group = "work", field = "url") {
    if (!file) return;
    if (group === "services" && !["image/png", "image/jpeg", "image/webp"].includes(file.type)) return tell("Choose a JPEG, PNG or WebP image.");
    if (file.size > 50 * 1024 * 1024) return tell("Choose a file under 50 MB.");
    wait(true);
    tell("Uploading…");
    try {
      let result;
      const chunk = 3000000;
      for (let offset = 0; offset < file.size; offset += chunk) {
        const headers = {
          "Content-Type": file.type,
          "X-More": offset + chunk < file.size ? "1" : "0",
          "X-Offset": String(offset),
        };
        if (result) headers["X-Upload-Name"] = result.name;
        result = await request("/api/admin/upload", {
          method: "POST", headers, body: file.slice(offset, offset + chunk)
        }, 30000);
      }
      change(group, i, { [field]: result.url });
    } catch (err) {
      tell(err.message);
    } finally {
      wait(false);
    }
  }
  async function save(e) {
    e.preventDefault();
    if (site.work.some((w) => !w.url))
      return tell("Upload a photo or video for every entry.");
    if (
      new Set(site.services.map((s) => s.name.trim().toLowerCase())).size !==
      site.services.length
    )
      return tell("Give each service a unique name.");
    const whatsapp=String(site.whatsapp||"").trim();
    if(whatsapp&&!/^\+?[1-9]\d{7,14}$/.test(whatsapp.replace(/[\s()-]/g,"")))return tell("Enter WhatsApp with country code, e.g. +92 followed by your business number.");
    const services = site.services.map(s => ({ ...s, slug: serviceSlug(s) }));
    if (services.some(s => !s.slug || s.slug.length > 200) || new Set(services.map(s=>s.slug)).size !== services.length) return tell("Give every service a unique name and page URL.");
    wait(true);
    try {
      const result = await api("site", {...site, services});
      authenticate({ ...session, site: result });
      set(result);
      tell("Changes saved.");
    } catch (err) {
      tell(err.message);
    } finally {
      wait(false);
    }
  }
  const add = (k, value) => {
    update(k, [value, ...site[k]]);
    requestAnimationFrame(() => {
      const row = document.querySelector('[data-group="' + k + '"]');
      if (row) {
        row.open = true;
        row.querySelector("input")?.focus();
      }
    });
  };
  return (
    <form
      onInvalid={(e) => {
        let el = e.target;
        while (el) {
          if (el.tagName === "DETAILS") el.open = true;
          el = el.parentElement;
        }
      }}
      className="ecc-editor"
      onSubmit={save}
    >
      <div className="ecc-save">
        <button disabled={busy} className="ecc-primary">
          Save changes
        </button>
        <span role="status">{status}</span>
        <a
          href={portfolio ? "/#portfolio" : "/"}
          target="_blank"
          rel="noreferrer"
        >
          View website ↗
        </a>
      </div>
      <fieldset disabled={busy}>
        {portfolio ? (
          <>
            <h2>Photos & videos</h2>
            <p>
              Upload JPEG, PNG, WebP, MP4 or WebM up to 50 MB each. The latest
              three published projects also appear on Home. Uncheck Published
              and save to hide an entry.
            </p>
            <button
              type="button"
              onClick={() =>
                add("work", {
                  title: "",
                  description: "",
                  category: "",
                  visible: true,
                  url: "",
                })
              }
            >
              + Add work
            </button>
            {site.work.map((w, i) => (
              <article key={w.url || "draft" + i}>
                <div>
                  {isSample(w.url) && <strong>Sample project</strong>}
                  {w.url && (
                    <Media
                      entry={{
                        ...w,
                        url: w.url.replace("/api/media/", "/api/admin/media/"),
                      }}
                    />
                  )}
                  <label>
                    Photo or video
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,video/mp4,video/webm"
                      onChange={(e) => upload(e.target.files[0], i)}
                    />
                  </label>
                </div>
                <div>
                  {input("Project title", w.title, (title) =>
                    change("work", i, { title }),
                  )}
                  {input(
                    "Category",
                    w.category,
                    (category) => change("work", i, { category }),
                    { required: false, placeholder: "Paint correction" },
                  )}
                  <label>
                    Description
                    <textarea
                      value={w.description}
                      maxLength={1500}
                      onChange={(e) =>
                        change("work", i, { description: e.target.value })
                      }
                    />
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={w.visible}
                      onChange={(e) =>
                        change("work", i, { visible: e.target.checked })
                      }
                    />{" "}
                    Published
                  </label>
                  <button type="button" onClick={() => remove("work", i)}>
                    Remove project
                  </button>
                </div>
              </article>
            ))}
          </>
        ) : (
          <>
            <h2>Business information</h2>
            <div className="ecc-fields">
              {Object.entries({
                phone: "Phone",
                whatsapp: "WhatsApp with country code (optional)",
                email: "Email",
                address: "Workshop address",
                hours: "Opening hours",
                announcement: "Announcement / offer (optional)",
              }).map(([k, label]) => (
                <div key={k}>
                  {input(label, site[k], (v) => update(k, v), {
                    name: k,
                    required: !["whatsapp", "announcement"].includes(k),
                    type: k === "email" ? "email" : "text",
                  })}
                </div>
              ))}
            </div>
            <details>
              <summary>Services & home services</summary>
              <p>Manage each service page, background image, description, included work and booking information. Save changes to publish.</p>
              <button
                type="button"
                onClick={() =>
                  add("services", {
                    name: "",
                    description: "",
                    image: -1,
                    home: false,
                    enabled: true,
                  })
                }
              >
                + Add service
              </button>
              {site.services.map((s, i) => { const d=serviceDetail(s); return (
                <details
                  name="services-edit"
                  className="edit-row"
                  data-group="services"
                  key={i}
                >
                  <summary>
                    <span>{s.name || "New service"}</span>
                    <b />
                  </summary>
                  <article>
                    <div>
                      {input("Service name", s.name, (name) =>
                        change("services", i, { name }),
                      )}
                      {input(
                        "Short description (service card)",
                        s.description,
                        (description) => change("services", i, { description }),
                        { required: false },
                      )}
                    </div>
                    <div>
                      <label>
                        <input
                          type="checkbox"
                          checked={s.home}
                          onChange={(e) =>
                            change("services", i, {
                              home: e.target.checked,
                              image: -1,
                            })
                          }
                        />{" "}
                        Home service
                      </label>
                      <label>
                        <input
                          type="checkbox"
                          checked={s.enabled}
                          onChange={(e) =>
                            change("services", i, { enabled: e.target.checked })
                          }
                        />{" "}
                        Published & available for booking
                      </label>
                      <button
                        type="button"
                        onClick={() => remove("services", i)}
                      >
                        Remove service
                      </button>
                    </div>
                    <div className="ecc-service-content">
                      <h2>Service detail page</h2>
                      <p>Page: <a href={"/"+serviceLink(s)} target="_blank" rel="noreferrer">View published service ↗</a></p>
                      {input("Hero tagline", d.tagline, tagline=>change("services",i,{tagline}),{required:false})}
                      <div className="ecc-service-images">
                        {[["heroImage","Hero background image"],["detailImage","Detail section image"]].map(([field,label])=><div key={field}>
                          <label>{label}<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>{upload(e.target.files[0],i,"services",field); e.target.value="";}} /></label>
                          <img src={d[field].replace("/api/media/","/api/admin/media/")} alt={label}/>
                          {s[field]&&<button type="button" onClick={()=>change("services",i,{[field]:""})}>Restore default image</button>}
                        </div>)}
                      </div>
                      <label>Full service description<textarea maxLength={3000} rows={5} value={d.detailDescription||""} onChange={e=>change("services",i,{detailDescription:e.target.value})}/></label>
                      <label>What's included (one item per line)<textarea maxLength={3000} rows={5} value={d.included} onChange={e=>change("services",i,{included:e.target.value})}/></label>
                      <label>Service process (one step per line: Title | Description)<textarea maxLength={3000} rows={5} value={d.process} onChange={e=>change("services",i,{process:e.target.value})}/></label>
                      <div className="ecc-fields">
                        {input("Estimated duration (optional)",d.duration,duration=>change("services",i,{duration}),{required:false})}
                        {input("Price or quote text (optional)",d.price,price=>change("services",i,{price}),{required:false})}
                      </div>
                    </div>
                  </article>
                </details>
              ); })}
            </details>
            <details>
              <summary>Packages & prices</summary>
              {site.plans.map((plan, i) => (
                <details
                  name="plans-edit"
                  className="edit-row"
                  data-group="plans"
                  key={i}
                >
                  <summary>
                    <span>{plan[0] || "Package"}</span>
                    <b />
                  </summary>
                  <article>
                    {plan.map((v, j) => (
                      <div key={j}>
                        {input(
                          ["Package", "Price (PKR)", "Description"][j] ||
                            "Included service " + (j - 2),
                          v,
                          (val) =>
                            update(
                              "plans",
                              site.plans.map((p, k) =>
                                k === i
                                  ? p.map((x, l) => (l === j ? val : x))
                                  : p,
                              ),
                            ),
                          j === 1 ? { pattern: "[0-9,]+" } : {},
                        )}
                      </div>
                    ))}
                  </article>
                </details>
              ))}
            </details>
            <details>
              <summary>Customer reviews</summary>
              <button
                type="button"
                onClick={() => add("reviews", { name: "", text: "" })}
              >
                + Add review
              </button>
              {site.reviews.map((r, i) => (
                <details
                  name="reviews-edit"
                  className="edit-row"
                  data-group="reviews"
                  key={i}
                >
                  <summary>
                    <span>
                      {(r.name || "New review") + (r.sample ? " · Sample" : "")}
                    </span>
                    <b />
                  </summary>
                  <article>
                    {input("Customer name", r.name, (name) =>
                      change("reviews", i, { name }),
                    )}
                    {r.sample && (
                      <label>
                        <input
                          type="checkbox"
                          checked={true}
                          onChange={() =>
                            change("reviews", i, { sample: false, vehicle: "" })
                          }
                        />{" "}
                        Sample review
                      </label>
                    )}
                    {input("Review", r.text, (text) =>
                      change("reviews", i, { text }),
                    )}
                    <button type="button" onClick={() => remove("reviews", i)}>
                      Remove review
                    </button>
                  </article>
                </details>
              ))}
            </details>
            <a className="block mt-4 underline" href="#work">
              Manage portfolio photos & videos →
            </a>
          </>
        )}
      </fieldset>
    </form>
  );
}
