const clock = document.querySelector('.site-clock');
const time = clock.querySelector('time');
const formatter = new Intl.DateTimeFormat('en-IE', {
  timeZone: 'Europe/Dublin',
  hourCycle: 'h23',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});

function updateDublinClock() {
  const now = new Date();
  const localTime = formatter.format(now);
  time.textContent = localTime;
  time.dateTime = localTime;
  setTimeout(updateDublinClock, 1000 - now.getMilliseconds());
}

updateDublinClock();
clock.hidden = false;
