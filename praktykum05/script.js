const resultsBody = document.querySelector('#results tbody');
const searchInput = document.getElementById('search');
const addForm = document.getElementById('addForm');

let isPlaceholderShown = false;

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function createProductRowHtml(product) {
    return `
        <tr>
            <td>${escapeHtml(product.id)}</td>
            <td>${escapeHtml(product.name)}</td>
            <td>${escapeHtml(Number(product.price).toFixed(2))} грн</td>
            <td>${escapeHtml(product.sku)}</td>
            <td>${escapeHtml(product.stock)} шт.</td>
        </tr>
    `;
}

function showMessageInResults(message, isError = false) {
    isPlaceholderShown = true;
    const cssClass = isError ? ' class="error"' : '';
    resultsBody.innerHTML = `<tr><td colspan="5"${cssClass}>${escapeHtml(message)}</td></tr>`;
}

function renderProducts(products) {
    if (!Array.isArray(products) || products.length === 0) {
        showMessageInResults('Товарів не знайдено.');
        return;
    }

    isPlaceholderShown = false;
    resultsBody.innerHTML = products.map(createProductRowHtml).join('');
}

function loadProducts(query = '') {
    const url = query !== ''
        ? 'api_list.php?q=' + encodeURIComponent(query)
        : 'api_list.php';

    fetch(url)
        .then(async (response) => {
            if (!response.ok) {
                let errorMsg = `Помилка HTTP: ${response.status}`;
                try {
                    const errData = await response.json();
                    if (errData && errData.error) {
                        errorMsg = errData.error;
                    }
                } catch (_) {}
                throw new Error(errorMsg);
            }
            return response.json();
        })
        .then((data) => {
            renderProducts(data);
        })
        .catch((error) => {
            showMessageInResults(error.message || 'Не вдалося завантажити список товарів.', true);
        });
}

loadProducts();

searchInput.addEventListener('input', () => {
    loadProducts(searchInput.value.trim());
});

addForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const formData = new FormData(addForm);

    fetch('api_add.php', {
        method: 'POST',
        body: formData,
    })
        .then(async (response) => {
            if (!response.ok) {
                let errorMsg = `Помилка HTTP: ${response.status}`;
                try {
                    const errData = await response.json();
                    if (errData && errData.error) {
                        errorMsg = errData.error;
                    }
                } catch (_) {}
                throw new Error(errorMsg);
            }
            return response.json();
        })
        .then((newProduct) => {
            const currentQuery = searchInput.value.trim().toLowerCase();
            if (currentQuery === '' || newProduct.name.toLowerCase().includes(currentQuery)) {
                if (isPlaceholderShown) {
                    resultsBody.innerHTML = '';
                    isPlaceholderShown = false;
                }
                resultsBody.insertAdjacentHTML('beforeend', createProductRowHtml(newProduct));
            }
            addForm.reset();
        })
        .catch((error) => {
            showMessageInResults(error.message || 'Помилка мережі при додаванні товару.', true);
        });
});