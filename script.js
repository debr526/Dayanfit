console.log('script.js loaded');
try {
    const statusEl = document.getElementById('js-status');
    if (statusEl) statusEl.textContent = 'JS: script loaded (before DOMContentLoaded)';
} catch (e) {
}

document.addEventListener("DOMContentLoaded", () => {
    console.log('DOMContentLoaded event fired');
    const form = document.getElementById('order-form') || document.querySelector("form");

    if (!form) {
        console.log('No <form> found on page');
        return;
    }

    // helper: get query param
    const getQueryParam = (name) => {
        try {
            return new URLSearchParams(window.location.search).get(name);
        } catch (err) {
            return null;
        }
    };

   
    const product = document.getElementById("product");
    const color = document.getElementById("color");
    const size = document.getElementById("size");
    const shoeSizeContainer = document.getElementById('shoe-size-container');
    const shoeSize = document.getElementById('shoe-size');

    const renderOrders = () => {
        const container = document.getElementById('order-log');
        if (!container) return;
        const raw = localStorage.getItem('orders') || '[]';
        let orders = [];
        try { orders = JSON.parse(raw); } catch (e) { orders = []; }
        if (!orders.length) {
            container.textContent = 'No orders yet.';
            
            const modalBody = document.getElementById('order-log-modal-body');
            if (modalBody) modalBody.textContent = 'No orders yet.';
            return;
        }
        const html = orders.map((o, i) => {
            const d = new Date(o.date).toLocaleString();
            return `<div class="order-entry"><strong>#${i+1} ${o.product}</strong> — ${o.name} (${o.phone})<br>Color: ${o.color} Size: ${o.size}<br>Note: ${o.note || '—'}<br><small>${d}</small></div>`;
        }).join('\n<hr>\n');
        container.innerHTML = html;
        const modalBody = document.getElementById('order-log-modal-body');
        if (modalBody) modalBody.innerHTML = html;
    };

    
    const preselectFromQuery = () => {
        const q = getQueryParam('product');
        if (q && product) {
            try { product.value = decodeURIComponent(q); } catch(e) { product.value = q; }
         
            const evt = new Event('change');
            product.dispatchEvent(evt);
        }
    };

   
    renderOrders();

    preselectFromQuery();

    form.addEventListener("submit", (e) => {
        e.preventDefault();

        const name = document.getElementById("fullname");
        const phone = document.getElementById("phone");

        const statusEl = document.getElementById('js-status');
        if (statusEl) statusEl.textContent = 'JS: running';

        if (!name.value.trim() || !phone.value.trim()) {
            alert("Please fill in all required fields.");
            return;
        }

       
        const phoneValue = phone.value.trim();
        if (!/^[0-9]+$/.test(phoneValue)) {
            alert("Phone number must contain only digits (0-9). Please remove letters or symbols.");
            phone.focus();
            return;
        }

        const productText = product ? product.value : 'N/A';
        const colorText = color ? color.value : 'N/A';
        const sizeText = (productText === 'Training Shoes' && shoeSize) ? shoeSize.value : (size ? size.value : 'N/A');
        const note = document.getElementById('note') ? document.getElementById('note').value : '';

        alert(`Order submitted successfully.\nName: ${name.value}\nPhone: ${phone.value}\nProduct: ${productText}\nColor: ${colorText}\nSize: ${sizeText}`);

        try {
            const raw = localStorage.getItem('orders') || '[]';
            const orders = JSON.parse(raw);
            orders.push({ name: name.value.trim(), phone: phone.value.trim(), product: productText, color: colorText, size: sizeText, note: note.trim(), date: (new Date()).toISOString() });
            localStorage.setItem('orders', JSON.stringify(orders));
        } catch (err) {
            console.error('Failed to save order to localStorage', err);
        }

        form.reset();
        renderOrders();
    });

    const openBtn = document.getElementById('open-order-log');
    const modal = document.getElementById('order-log-modal');
    const modalOverlay = document.getElementById('order-log-overlay');
    const closeBtn = document.getElementById('close-order-log');

    const openModal = () => {
        if (!modal) return;
        renderOrders();
        modal.classList.add('show');
        modal.setAttribute('aria-hidden', 'false');
    };
    const closeModal = () => {
        if (!modal) return;
        modal.classList.remove('show');
        modal.setAttribute('aria-hidden', 'true');
    };

    if (openBtn) openBtn.addEventListener('click', (ev) => { ev.preventDefault(); openModal(); });
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (modalOverlay) modalOverlay.addEventListener('click', closeModal);
    document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') closeModal(); });

    const fieldDebug = document.getElementById('field-debug');
    if (product) {
        const toggleSizeFields = () => {
            if (product.value === 'Training Shoes') {
                if (shoeSizeContainer) shoeSizeContainer.style.display = 'block';
                if (size) size.style.display = 'none';
            } else {
                if (shoeSizeContainer) shoeSizeContainer.style.display = 'none';
                if (size) size.style.display = 'inline-block';
            }
        };
        product.addEventListener('change', toggleSizeFields);
      
        toggleSizeFields();
    } else {
        if (fieldDebug) fieldDebug.textContent = 'Debug: no product element found';
    }
});


window.addEventListener('error', function (ev) {
  console.error('Window error:', ev.error || ev.message || ev);
  const statusEl = document.getElementById('js-status'); if (statusEl) statusEl.textContent = 'JS: error (check console)';
});
