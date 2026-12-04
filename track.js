import {readOrderTracking} from './firebase.js?v=0.9.9';

const message = document.getElementById('tracking-message');
const details = document.getElementById('tracking-details');
const refresh = document.getElementById('tracking-refresh');
const token = location.hash.slice(1);

async function showStatus(announceUpdate = false) {
  refresh.disabled = true;
  details.hidden = true;
  message.textContent = 'Checking your order…';
  try {
    const order = await readOrderTracking(token);
    if (!order) {
      message.textContent = 'This tracking link could not be found. Open the full link from your confirmation email.';
      return;
    }
    document.getElementById('tracking-number').textContent = order.orderNumber;
    document.getElementById('tracking-status').textContent = order.status;
    details.hidden = false;
    message.textContent = announceUpdate ? 'Order status updated.' : '';
  } catch {
    message.textContent = 'Order status is temporarily unavailable. Please try again.';
  } finally {
    refresh.disabled = false;
  }
}

if (/^[a-f0-9]{48}$/.test(token)) {
  refresh.hidden = false;
  refresh.addEventListener('click', () => showStatus(true));
  showStatus();
} else {
  message.textContent = 'Open the full tracking link from your Sweet Symphony confirmation email.';
}
