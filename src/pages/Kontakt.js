import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import emailjs from '@emailjs/browser';
import { Seite, Reihen } from '../components/Seite';
import { TELEFON, TELEFON_TEXT, FOTO } from '../components/premium';

// gespeichert: nur 'web' oder 'automation', weil das Admin-Dashboard und die Mail-Vorlagen damit arbeiten
const LEISTUNGEN = [
  { wert: 'automation', gespeichert: 'automation', text: 'KI & Automatisierung' },
  { wert: 'software', gespeichert: 'automation', text: 'Software' },
  { wert: 'it', gespeichert: 'automation', text: 'IT-Betreuung' },
  { wert: 'web', gespeichert: 'web', text: 'Website' },
];

const DANACH = [
  { titel: 'Sie schreiben mir', text: 'Ein paar Sätze reichen: was Sie vorhaben oder wo es heute hakt.' },
  { titel: 'Ich antworte persönlich', text: 'In der Regel innerhalb von 24 Stunden, direkt von mir.' },
  { titel: 'Wir reden 15 Minuten', text: 'Am Telefon, per Video oder vor Ort. Kostenlos und unverbindlich.' },
];

const Kontakt = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    subject: '',
    email: '',
    phone: '',
    message: '',
    service: 'automation' // Wert aus LEISTUNGEN
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleServiceChange = (newService) => {
    setFormData(prev => ({
      ...prev,
      service: newService
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // EmailJS-Parameter
    const serviceId = 'service_afpfy1j';
    const kundenTemplateId = 'template_fw9x2wq'; // Bestätigung an den Kunden
    const adminTemplateId = 'template_gvq1rpc'; // Benachrichtigung an contact@mapsol.ch (To Email fest im Template)
    const publicKey = 'KO9HWxyOS-h0kfPdY';

    const leistung = LEISTUNGEN.find((l) => l.wert === formData.service) || LEISTUNGEN[0];
    const leistungText = leistung.text;
    const betreff = formData.subject.trim() || `Anfrage ${leistungText}`;
    const nachricht = formData.message.trim() || 'Bitte rufen Sie mich zurück.';

    const anfrage = {
      name: formData.name,
      email: formData.email,
      phone: formData.phone || '',
      subject: betreff,
      message: nachricht,
      service: leistung.gespeichert,
    };

    // Reihenfolge: 1. speichern, 2. Mail an Mark, 3. Bestätigung an den Kunden.
    // So geht keine Anfrage verloren, auch wenn eine Mail scheitert.
    let gespeichert = false;
    try {
      // Firebase erst beim Absenden laden (spart auf allen anderen Seiten Ladezeit)
      const { addContactRequest } = await import('../firebase/contactRequests');
      await addContactRequest(anfrage);
      gespeichert = true;
    } catch (firestoreError) {
      console.error('Fehler beim Speichern in Firestore:', firestoreError);
    }

    let markInformiert = false;
    try {
      await emailjs.send(serviceId, adminTemplateId, {
        ...anfrage,
        phone: anfrage.phone || 'Nicht angegeben',
        service: leistungText,
        subject: `🔔 Neue Kontaktanfrage: ${betreff}`,
      }, publicKey);
      markInformiert = true;
    } catch (adminError) {
      console.error('Admin-Benachrichtigung fehlgeschlagen:', adminError);
    }

    if (!gespeichert && !markInformiert) {
      setError(`Ihre Nachricht konnte leider nicht gesendet werden. Bitte rufen Sie mich direkt an: ${TELEFON_TEXT}, oder schreiben Sie an contact@mapsol.ch.`);
      setLoading(false);
      if (window.gtag) window.gtag('event', 'anfrage_fehler', { seite: window.location.pathname });
      return;
    }

    // Bestätigung an den Kunden: schön, aber nicht nötig
    emailjs.send(serviceId, kundenTemplateId, anfrage, publicKey)
      .catch((kundenError) => console.error('Bestätigung an Kunden fehlgeschlagen:', kundenError));

    if (window.gtag) window.gtag('event', 'anfrage_gesendet', { leistung: formData.service, seite: window.location.pathname });
    setLoading(false);
    navigate('/danke');
  };

  return (
    <Seite>
      <Helmet>
        <title>Kontakt | MAPSOL – Neftenbach bei Winterthur</title>
        <meta name="description" content="Kostenloses Erstgespräch mit MAPSOL in Neftenbach bei Winterthur: Websites, SEO und KI-Automatisierung für KMU. Per Formular, E-Mail oder Telefon 076 310 15 12." />
        <link rel="canonical" href="https://www.mapsol.ch/kontakt" />
      </Helmet>

      <section className="m-sk m-kontakt-kopf">
        <div className="m-wrap">
          <span className="m-label m-sk-rubrik">Kontakt</span>
          <div className="m-kontakt-raster">
            <div className="m-kontakt-titel">
              <h1 className="m-sk-titel">Lassen Sie uns <span className="m-verlauf">reden.</span></h1>
              <p className="m-lead m-sk-lead">Das Erstgespräch ist kostenlos und unverbindlich. Schreiben Sie mir kurz, worum es geht.</p>
            </div>

            <form className="m-form m-panel m-kontakt-form" onSubmit={handleSubmit} aria-label="Kontaktformular">
              <h2 className="m-panel-titel">Nachricht schreiben</h2>
              {error && <p className="m-fehler" role="alert">{error}</p>}

              <fieldset className="m-wahl">
                <legend>Wofür interessieren Sie sich?</legend>
                <input type="hidden" name="service" value={(LEISTUNGEN.find((l) => l.wert === formData.service) || LEISTUNGEN[0]).gespeichert} />
                <div className="m-wahl-knoepfe">
                  {LEISTUNGEN.map((l) => (
                    <button
                      type="button"
                      key={l.wert}
                      aria-pressed={formData.service === l.wert}
                      onClick={() => handleServiceChange(l.wert)}
                    >
                      {l.text}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="m-form-2">
                <label>
                  Name
                  <input name="name" autoComplete="name" value={formData.name} onChange={handleChange} required />
                </label>
                <label>
                  E-Mail
                  <input name="email" type="email" autoComplete="email" value={formData.email} onChange={handleChange} required />
                </label>
              </div>
              <label>
                Telefon <span className="m-optional">(freiwillig, für einen Rückruf)</span>
                <input name="phone" type="tel" autoComplete="tel" value={formData.phone} onChange={handleChange} />
              </label>
              <label>
                Nachricht <span className="m-optional">(freiwillig)</span>
                <textarea name="message" value={formData.message} onChange={handleChange} rows={5} placeholder="Worum geht es? Ein Satz reicht. Oder einfach: Bitte rufen Sie mich an." />
              </label>

              <button type="submit" className="m-tlink m-tlink-gross" disabled={loading}>
                {loading ? 'Wird gesendet …' : <>Nachricht senden <span className="m-pfeil" aria-hidden="true">→</span></>}
              </button>
            </form>

            <div className="m-kontakt-danach">
              <div className="m-person-kopf">
                <img src={FOTO} alt="" width="56" height="56" />
                <div>
                  <b>Mark-Antonio Bosnjak</b>
                  <span>Sie schreiben direkt mir.</span>
                </div>
              </div>
              <span className="m-label">So geht es weiter</span>
              <Reihen eintraege={DANACH} versetzt={false} />
            </div>
          </div>
        </div>
      </section>

      {/* Für alle, die lieber direkt anrufen oder mailen */}
      <section className="m-direkt" aria-label="Direkter Kontakt">
        <div className="m-wrap m-direkt-in">
          <a className="m-direkt-feld" href={`tel:${TELEFON}`}>
            <span className="m-label">Lieber anrufen?</span>
            <b>{TELEFON_TEXT}</b>
          </a>
          <a className="m-direkt-feld" href="mailto:contact@mapsol.ch">
            <span className="m-label">Oder per E-Mail</span>
            <b>contact@mapsol.ch</b>
          </a>
          <div className="m-direkt-feld">
            <span className="m-label">Standort</span>
            <b>Neftenbach ZH</b>
            <span>Gespräche vor Ort oder per Video, in der ganzen Deutschschweiz.</span>
          </div>
        </div>
      </section>
    </Seite>
  );
};

export default Kontakt;
