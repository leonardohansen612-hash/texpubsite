const lots = [
  {
    label: '1º lote',
    start: '2026-12-01',
    end: '2026-12-08',
    price: 70,
    pixCode: '00020126360014br.gov.bcb.pix011461943548000160520400005303986540570.005802BR5924TEXBEER PUB JUNDIAI LTDA6007JUNDIAI62170513WHITENEON30126304D0B3',
    pixQrFile: './pix-70.svg',
    mercadoPagoUrl: 'https://mpago.la/19bCWvx',
  },
  {
    label: '2º lote',
    start: '2026-12-09',
    end: '2026-12-15',
    price: 80,
    pixCode: '00020126360014br.gov.bcb.pix011461943548000160520400005303986540580.005802BR5924TEXBEER PUB JUNDIAI LTDA6007JUNDIAI62170513WHITENEON30126304C05C',
    pixQrFile: './pix-80.svg',
    mercadoPagoUrl: 'https://mpago.la/1pzWCzc',
  },
  {
    label: '3º lote',
    start: '2026-12-16',
    end: '2026-12-23',
    price: 90,
    pixCode: '00020126360014br.gov.bcb.pix011461943548000160520400005303986540590.005802BR5924TEXBEER PUB JUNDIAI LTDA6007JUNDIAI62170513WHITENEON301263043362',
    pixQrFile: './pix-90.svg',
    mercadoPagoUrl: 'https://mpago.la/1uyGxcm',
  },
];

const eventCalendar = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Sao_Paulo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

function localDate(date) {
  const parts = Object.fromEntries(eventCalendar.formatToParts(date).map(({ type, value }) => [type, value]));
  return [parts.year, parts.month, parts.day].join('-');
}

function activeLot(date) {
  const today = localDate(date);
  return lots.find(lot => today >= lot.start && today <= lot.end);
}

function setMercadoPago(link) {
  if (!link) return;
  const url = new URL(link, location.origin);
  const allowedHosts = ['mpago.la', 'mercadopago.com.br', 'www.mercadopago.com.br'];
  if (!url || url.protocol !== 'https:' || !allowedHosts.includes(url.hostname)) return;
  document.querySelector('#mercado-pago').href = url.href;
  document.querySelector('#mercado-pago-option').hidden = false;
}

async function showCheckout() {
  const now = new Date();
  const checkout = activeLot(now);
  if (!checkout) {
    if (localDate(now) > lots.at(-1).end) {
      document.querySelector('#checkout-pending').textContent = 'Vendas antecipadas encerradas.';
    }
    return;
  }

  const qr = document.querySelector('#pix-qr');
  qr.src = checkout.pixQrFile;
  await qr.decode();

  const price = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  document.querySelector('#ticket-price').textContent = checkout.label + ' · ' + price.format(checkout.price) + ' por pessoa';
  setMercadoPago(checkout.mercadoPagoUrl);
  const pixCode = document.querySelector('#pix-code');
  pixCode.value = checkout.pixCode;
  document.querySelector('#copy-pix').addEventListener('click', async () => {
    const status = document.querySelector('#copy-status');
    try {
      await navigator.clipboard.writeText(pixCode.value);
      status.textContent = 'Código Pix copiado.';
    } catch {
      pixCode.focus();
      pixCode.select();
      status.textContent = 'Selecione e copie o código Pix.';
    }
  });

  const consent = document.querySelector('#accept-terms');
  const options = document.querySelector('#checkout-options');
  consent.checked = false;
  consent.addEventListener('change', () => {
    options.hidden = !consent.checked;
  });
  document.querySelector('#checkout-consent').hidden = false;
  document.querySelector('#checkout-pending').hidden = true;
}

showCheckout().catch(() => {
  document.querySelector('#checkout-pending').textContent = 'O pagamento está indisponível no momento.';
});
