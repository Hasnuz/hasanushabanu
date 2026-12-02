const envelopeIntro = document.querySelector('.envelope-intro');
if (envelopeIntro && typeof envelopeIntro.showModal === 'function') {
  let opening = false;
  let revealTimer;
  const revealInvitation = () => {
    clearTimeout(revealTimer);
    envelopeIntro.close();
    document.body.classList.remove('envelope-locked');
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.body.classList.add('petal-shower');
      setTimeout(() => document.body.classList.remove('petal-shower'), 9500);
    }
    const heading = document.querySelector('h1');
    heading.setAttribute('tabindex', '-1');
    heading.focus({preventScroll: true});
  };
  envelopeIntro.showModal();
  document.body.classList.add('envelope-locked');
  document.querySelector('.monogram-reveal').addEventListener('click', () => {
    if (opening) return;
    opening = true;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return revealInvitation();
    envelopeIntro.classList.add('opening');
    revealTimer = setTimeout(revealInvitation, 2300);
  });
  envelopeIntro.addEventListener('cancel', event => {event.preventDefault(); revealInvitation();});
}
const events = {
  nikkah: {title: 'Nikkah · Hasanuzamaan & Shabanu Yasmin', date: '20261220T053000Z', location: 'Amaanath Convention Centre, Tirur, Kerala.', filename: 'hasanuzamaan-shabanu-nikkah.ics'},
  wedding: {title: 'Wedding · Hasanuzamaan & Shabanu Yasmin', date: '20261221T053000Z', location: 'N.K House, Kottarakoth, Thamarassery, Kozhikode, Kerala.', filename: 'hasanuzamaan-shabanu-wedding.ics'}
};
function updateCountdown() {
  const remaining = Math.max(0, new Date('2026-12-20T11:00:00+05:30').getTime() - Date.now());
  const total = Math.floor(remaining / 1000);
  const values = {days: Math.floor(total / 86400), hours: Math.floor(total / 3600) % 24, minutes: Math.floor(total / 60) % 60, seconds: total % 60};
  for (const [key, value] of Object.entries(values)) document.getElementById(key).textContent = String(value).padStart(2, '0');
  if (!remaining) document.getElementById('countdown-label').textContent = 'With love and duas, celebrating our new beginning.';
}
updateCountdown();
setInterval(updateCountdown, 1000);
const escapeICS = value => value.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
function foldICS(line) {
  const encoder = new TextEncoder();
  let output = '', width = 0;
  for (const char of line) {const bytes = encoder.encode(char).length; if (width + bytes > 75) { output += '\r\n '; width = 1; } output += char; width += bytes;}
  return output;
}
document.querySelectorAll('[data-event]').forEach(button => button.addEventListener('click', () => {
  const key = button.dataset.event, event = events[key];
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//HS Wedding//Invitation//EN', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT', `UID:${key}-202612-hasanuzamaan-shabanu@invitation.local`, `DTSTAMP:${stamp}`, `DTSTART:${event.date}`, `SUMMARY:${escapeICS(event.title)}`, `LOCATION:${escapeICS(event.location)}`, 'DESCRIPTION:Insha Allah. We warmly invite you to celebrate with us. Starts at 11:00 AM Indian Standard Time.', 'END:VEVENT', 'END:VCALENDAR'];
  const url = URL.createObjectURL(new Blob([lines.map(foldICS).join('\r\n') + '\r\n'], {type: 'text/calendar;charset=utf-8'}));
  const link = document.createElement('a'); link.href = url; link.download = event.filename; document.body.appendChild(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000);
}));
