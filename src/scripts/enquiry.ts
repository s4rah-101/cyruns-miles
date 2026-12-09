// Sends enquiry forms (<form data-enquiry>) to the CYRUNS mailer that the previous site used:
//   /mail/enquiry.php        general contact form   (name, email, phone, subject, message)
//   /mail/event_enquiry.php  race enquiry form      (name, email, mobile, city, country, event_interested, package, …)
// The mailer emails the enquiry to the CYRUNS team and answers with JSON: { success: boolean, message: string }.
// If it can't be reached, the visitor is offered WhatsApp and email with their enquiry already written out.

type Result = { success?: boolean; message?: string };

const LABELS: Record<string, string> = {
  event_interested: 'Race', package: 'Package', 'travel-partner': 'Travelling', accommodation: 'Room',
  'hear-about-us': 'Heard about us via', city: 'City', country: 'Country', subject: 'Subject',
  phone: 'Phone', mobile: 'Phone', email: 'Email',
};

function summary(data: FormData): string {
  const lines = [`Hi CYRUNS Miles, I'm ${data.get('name')}.`];
  for (const [k, v] of data) {
    if (!v || ['name', 'message', 'action', '_gotcha'].includes(k) || !LABELS[k]) continue;
    lines.push(`${LABELS[k]}: ${v}`);
  }
  if (data.get('message')) lines.push('', String(data.get('message')));
  return lines.join('\n');
}

const esc = (t: string) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function setStatus(el: HTMLElement, kind: 'busy' | 'ok' | 'error', html: string) {
  el.innerHTML = html;
  el.dataset.kind = kind;
  el.hidden = false;
}

document.querySelectorAll<HTMLFormElement>('form[data-enquiry]').forEach((form) => {
  const status = form.querySelector<HTMLElement>('[data-status]')!;
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const buttonHtml = button.innerHTML;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    if (data.get('_gotcha')) return; // spam bot filled the hidden field
    data.delete('_gotcha');
    data.set('action', 'cyruns_enquiry');

    button.disabled = true;
    button.textContent = 'Sending…';
    setStatus(status, 'busy', 'Sending your enquiry…');

    let result: Result | null = null;
    try {
      const res = await fetch(form.dataset.endpoint!, {
        method: 'POST',
        body: new URLSearchParams(data as any),
        headers: { Accept: 'application/json' },
      });
      if (res.ok) result = await res.json();
    } catch {
      result = null;
    }

    button.disabled = false;
    button.innerHTML = buttonHtml;

    if (result?.success) {
      form.reset();
      setStatus(status, 'ok', `<strong>Thank you!</strong> ${result.message ? esc(result.message) : 'We’ve received your enquiry and will get back to you shortly.'}`);
      return;
    }
    const text = summary(data);
    const wa = `https://wa.me/${form.dataset.whatsapp}?text=${encodeURIComponent(text)}`;
    const mail = `mailto:${form.dataset.email}?subject=${encodeURIComponent('Enquiry from the website')}&body=${encodeURIComponent(text)}`;
    const why = result?.message ? `${esc(result.message)} ` : 'We couldn’t send your enquiry just now. ';
    setStatus(status, 'error', `${why}Please send it to us on <a href="${wa}" target="_blank" rel="noopener">WhatsApp</a> or by <a href="${mail}">email</a>; we’ve written it out for you.`);
  });
});
