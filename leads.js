/* Envio de leads (Web3Forms), partilhado por todas as páginas com formulário. */
const WEB3FORMS_ACCESS_KEY = "8590886e-43b9-467e-afd5-16fbdbc2174b";

function showToast() {
    const t = document.getElementById('toast');
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 4000);
}

function collectForm(form) {
    const data = {};
    form.querySelectorAll('.form-label').forEach(label => {
        const key = label.textContent.trim().replace(/\s*\*\s*$/, '').trim();
        const parent = label.parentElement;
        const pillGroup = parent.querySelector('.proc-pill-group');
        if (pillGroup) {
            const checked = pillGroup.querySelector('input[type="radio"]:checked');
            if (checked) {
                const pillLabel = checked.closest('.proc-pill');
                data[key] = pillLabel ? pillLabel.textContent.trim() : checked.value;
            }
        } else {
            const field = parent.querySelector('.form-input');
            if (field) {
                const val = field.value.trim();
                if (val) data[key] = val;
            }
        }
    });
    return data;
}

async function sendLead(form, origem, onSuccess) {
    if (!form.reportValidity()) return;
    const btn = form.querySelector('[type="submit"]');
    const originalText = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = 'A enviar…'; }
    try {
        const payload = {
            access_key: WEB3FORMS_ACCESS_KEY,
            subject: 'Nova lead FleetWise — ' + origem,
            from_name: 'Site FleetWise',
            origem,
            botcheck: '',
            ...collectForm(form)
        };
        const res = await fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify(payload)
        });
        const json = await res.json();
        if (json.success) {
            showToast();
            form.reset();
            if (onSuccess) onSuccess();
        } else {
            alert('Erro ao enviar: ' + (json.message || 'Resposta inválida do servidor. Tente novamente.'));
        }
    } catch (err) {
        alert('Erro de rede ao enviar o formulário. Verifique a sua ligação e tente novamente.');
    } finally {
        if (btn) { btn.disabled = false; btn.textContent = originalText; }
    }
}
