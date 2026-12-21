/* ============================================================
   INVIO DEL MODULO DI CONTATTO CON EMAILJS
   Questo è l'UNICO file JavaScript del sito (insieme alla libreria di EmailJS): serve solo nella pagina Contatti.
   Fa due cose: controlla i campi del modulo (messaggi d'errore accessibili) e poi invia il messaggio con EmailJS.
   ============================================================ */

/* ------------------------------------------------------------
   1. LE MIE CHIAVI DI EMAILJS (un solo punto, qui)
   Si trovano nel mio account su emailjs.com:
   - Service ID: in "Email Services" (il servizio collegato alla mia casella)
   - Template ID: nel template "Contact Us"
   - Public Key: in "Account > General"
   La Public Key è fatta per stare nel codice: è "pubblica" di proposito.
   Se un giorno cambio servizio o template, modifico solo queste tre righe.
   ------------------------------------------------------------ */
const EMAILJS_SERVICE_ID = "service_swh5wpg";
const EMAILJS_TEMPLATE_ID = "template_g2xongp";
const EMAILJS_PUBLIC_KEY = "1Eoi1tyGH7eSuYyv9";

/* ------------------------------------------------------------
   2. I TESTI CHE MOSTRO DOPO L'INVIO
   ------------------------------------------------------------ */
const TESTO_SUCCESSO = "Grazie! Il tuo messaggio è stato inviato, ti risponderò il prima possibile.";
const TESTO_ERRORE = "Non è stato possibile inviare il messaggio. Riprova tra poco o scrivimi direttamente.";
const TESTO_BOTTONE_INVIO = "Invio in corso...";

/* ------------------------------------------------------------
   3. COLLEGO IL MODULO A EMAILJS
   ------------------------------------------------------------ */
const modulo = document.querySelector("#modulo-contatti");
const esito = modulo.querySelector(".esito-invio"); // il paragrafo dove scrivo il messaggio di esito
const bottone = modulo.querySelector("button[type='submit']");
const testoBottoneOriginale = bottone.textContent;

// Preparo la libreria di EmailJS con la mia Public Key
emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });

// Scrive il messaggio di esito (verde se è andato bene, rosso se c'è stato un errore)
function mostraEsito(testo, riuscito) {
  esito.textContent = testo;
  esito.classList.toggle("esito-successo", riuscito);
  esito.classList.toggle("esito-errore", !riuscito);
}

/* ------------------------------------------------------------
   4. CONTROLLO DEI CAMPI (al posto dei fumetti del browser)
   Il modulo ha novalidate, quindi il browser non mostra i suoi messaggi: li mostro io, sotto il campo.
   Per sapere se un campo è valido uso comunque le regole native dell'HTML (required, type="email") con checkValidity().
   ------------------------------------------------------------ */
const campi = modulo.querySelectorAll(".campo-input");

// Controlla UN campo. Se non è valido: aggiungo aria-invalid="true" (lo dice agli screen reader e il CSS lo colora di rosso)
// e scrivo il messaggio nel suo paragrafo (il testo che cambia è ciò che fa leggere aria-live). Se è valido, tolgo tutto.
function controllaCampo(campo) {
  const messaggio = document.getElementById(campo.getAttribute("aria-describedby"));
  if (campo.checkValidity()) {
    campo.removeAttribute("aria-invalid");
    messaggio.textContent = "";
    return true;
  }
  campo.setAttribute("aria-invalid", "true");
  messaggio.textContent = campo.dataset.errore; // il testo sta nell'HTML, in data-errore
  return false;
}

campi.forEach(function (campo) {
  // Appena scrivo nel campo lo segno come "toccato": prima di allora non mostro errori (il campo vuoto non è subito rosso)
  campo.addEventListener("input", function () {
    campo.dataset.toccato = "true";
    // Se il campo era in errore, lo ricontrollo a ogni lettera: l'errore sparisce appena il valore diventa giusto
    if (campo.hasAttribute("aria-invalid")) {
      controllaCampo(campo);
    }
  });
  // Quando esco da un campo toccato, lo controllo
  campo.addEventListener("blur", function () {
    if (campo.dataset.toccato) {
      controllaCampo(campo);
    }
  });
});

// Quando premo "Invia Messaggio" parte questo codice, anche se i campi non sono validi (c'è novalidate):
// controllo tutti i campi; se qualcuno è sbagliato mostro gli errori, porto il cursore sul primo e non invio niente.
modulo.addEventListener("submit", function (evento) {
  evento.preventDefault(); // non ricarico la pagina: invio i dati da qui

  let primoErrato = null;
  campi.forEach(function (campo) {
    if (!controllaCampo(campo) && !primoErrato) {
      primoErrato = campo;
    }
  });
  if (primoErrato) {
    primoErrato.focus(); // lo screen reader legge l'etichetta del campo e il suo messaggio d'errore
    return;
  }

  // Disattivo il bottone mentre invio, così non si può premere due volte
  bottone.disabled = true;
  bottone.textContent = TESTO_BOTTONE_INVIO;
  esito.textContent = "";
  esito.classList.remove("esito-successo", "esito-errore");

  // sendForm legge i campi del modulo (name, email, message) e li manda al template di EmailJS
  emailjs
    .sendForm(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, modulo)
    .then(function () {
      mostraEsito(TESTO_SUCCESSO, true);
      modulo.reset(); // svuoto i campi
      campi.forEach(function (campo) {
        delete campo.dataset.toccato; // i campi tornano "non toccati": vuoti ma senza errori
      });
    })
    .catch(function () {
      mostraEsito(TESTO_ERRORE, false);
    })
    .finally(function () {
      // In ogni caso riattivo il bottone
      bottone.disabled = false;
      bottone.textContent = testoBottoneOriginale;
    });
});
