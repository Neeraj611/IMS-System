/*
 Updated script.js to connect to backend APIs:
 - POST /api/auth/login
 - POST /api/auth/register (not used by UI by default)
 - GET /api/inventory
 - POST /api/inventory
 - DELETE /api/inventory/:id

 Make sure to set API_BASE if your backend runs on a different host/port.
*/

const API_BASE =
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? 'http://localhost:5000'
    : '';


let currentUser = null;
let currentPage = 'login';

function showPage(pageId) {
    const pages = ['login-page', 'dashboard-page', 'inventory-page-employee', 'inventory-page-manager', 'inventory-page-admin', 'add-product-page', 'reports-page', 'settings-page'];
    pages.forEach(page => {
        const element = document.getElementById(page);
        if (element) element.classList.add('hidden');
    });
    const targetPage = document.getElementById(pageId);
    if (targetPage) {
        targetPage.classList.remove('hidden');
        currentPage = pageId;
    }
    updateNavigation(pageId);
}

function showInventoryPage() {
    if (!currentUser) return;
    const rolePageMap = {
        'employee': 'inventory-page-employee',
        'manager': 'inventory-page-manager',
        'admin': 'inventory-page-admin'
    };
    const pageId = rolePageMap[currentUser.role];
    if (pageId) {
        showPage(pageId);
        loadInventory(); // load data when showing inventory
    }
}

function updateNavigation(pageId) {
    const navItems = ['nav-dashboard', 'nav-inventory', 'nav-reports', 'nav-settings'];
    navItems.forEach(item => {
        const element = document.getElementById(item);
        if (element) {
            element.classList.remove('nav-active');
            element.classList.add('text-gray-500', 'hover:text-gray-700');
            element.classList.remove('text-indigo-600');
        }
    });

    const activeNavMap = {
        'dashboard-page': 'nav-dashboard',
        'inventory-page-employee': 'nav-inventory',
        'inventory-page-manager': 'nav-inventory',
        'inventory-page-admin': 'nav-inventory',
        'add-product-page': 'nav-inventory',
        'reports-page': 'nav-reports',
        'settings-page': 'nav-settings'
    };

    const activeNav = activeNavMap[pageId];
    if (activeNav) {
        const element = document.getElementById(activeNav);
        if (element) {
            element.classList.add('nav-active');
            element.classList.remove('text-gray-500', 'hover:text-gray-700');
            element.classList.add('text-indigo-600');
        }
    }
}

async function handleLogin(event) {
    event.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const role = document.getElementById('role').value;

    if (!email || !password) {
        alert('Please fill in all fields');
        return;
    }

    const button = event.target.querySelector('button[type="submit"]');
    const originalText = button.innerHTML;
    button.innerHTML = '<svg class="animate-spin w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle></svg>Signing In...';
    button.disabled = true;

    try {
        const res = await fetch(API_BASE + '/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: email, password })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Login failed');

        currentUser = { email: data.username, role: data.role, name: data.username.split('@')[0] };
        document.getElementById('user-name').textContent = currentUser.name;
        document.getElementById('user-role').textContent = currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1);

        document.getElementById('login-nav').style.display = 'none';
        document.getElementById('main-nav').style.display = 'flex';
        document.getElementById('user-menu').style.display = 'flex';

        showPage('dashboard-page');

    } catch (err) {
        alert(err.message);
    } finally {
        button.innerHTML = originalText;
        button.disabled = false;
    }
}

function logout() {
    currentUser = null;
    document.getElementById('email').value = '';
    document.getElementById('password').value = '';
    document.getElementById('login-nav').style.display = 'flex';
    document.getElementById('main-nav').style.display = 'none';
    document.getElementById('user-menu').style.display = 'none';
    showPage('login-page');
}

function showForgotPassword() {
    alert('Forgot Password - frontend placeholder');
}

function showCreateAdmin() {
    showPage('add-product-page');
}

function showAddProductForm() {
    showPage('add-product-page');
}

function goBackToInventory() {
    showInventoryPage();
}

async function addNewProduct(event) {
    event.preventDefault();
    const form = event.target;
    const formData = new FormData(form);
    const productData = {
        name: formData.get('product-name'),
        sku: formData.get('product-sku'),
        category: formData.get('product-category'),
        price: parseFloat(formData.get('product-price')) || 0,
        quantity: parseInt(formData.get('product-quantity')) || 0,
        min_stock: parseInt(formData.get('product-min-stock')) || 0,
        description: formData.get('product-description')
    };

    try {
        const res = await fetch(API_BASE + '/api/inventory', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(productData)
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Could not add product');

        alert(productData.name + ' added');
        form.reset();
        showInventoryPage();
        loadInventory();
    } catch (err) {
        alert(err.message);
    }
}

async function loadInventory() {
    try {
        const res = await fetch(API_BASE + '/api/inventory');
        const items = await res.json();
        populateTables(items);
    } catch (err) {
        console.error(err);
    }
}

function populateTables(items) {
    const managerTable = document.querySelector('#manager-inventory-table tbody');
    const adminTable = document.querySelector('#admin-inventory-table tbody');
    const employeeTable = document.querySelector('#inventory-page-employee table tbody');

    const clear = (tbody) => { if (tbody) tbody.innerHTML = ''; };

    clear(managerTable);
    clear(adminTable);
    clear(employeeTable);

    items.forEach(item => {
        const rowHtml = `
            <tr class="hover:bg-gray-50" data-id="${item.id}">
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">${item.name}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${item.sku || ''}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${item.category || ''}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${item.quantity}</td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${stockClass(item.quantity, item.min_stock)}">${stockText(item.quantity, item.min_stock)}</span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">$${parseFloat(item.price).toFixed(2)}</td>
              <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <button onclick="editItem(this)" class="text-indigo-600 hover:text-indigo-900 mr-3">Edit</button>
                ${currentUser && currentUser.role === 'admin' ? '<button onclick="deleteItem(this)" class="text-red-600 hover:text-red-900">Delete</button>' : ''}
              </td>
            </tr>
        `;
        if (managerTable) managerTable.insertAdjacentHTML('beforeend', rowHtml);
        if (adminTable) adminTable.insertAdjacentHTML('beforeend', rowHtml);
        if (employeeTable) employeeTable.insertAdjacentHTML('beforeend', rowHtml);
    });
}

function stockClass(qty, min) {
    if (qty === 0) return 'bg-red-100 text-red-800';
    if (qty <= (min || 5)) return 'bg-yellow-100 text-yellow-800';
    return 'bg-green-100 text-green-800';
}
function stockText(qty, min) {
    if (qty === 0) return 'Out of Stock';
    if (qty <= (min || 5)) return 'Low Stock';
    return 'In Stock';
}

function editItem(button) {
    const row = button.closest('tr');
    const id = row.dataset.id;
    const name = row.children[0].textContent;
    const qty = row.children[3].textContent;
    const price = row.children[5].textContent.replace('$','');

    const newName = prompt('Edit name', name);
    const newQty = prompt('Edit quantity', qty);
    const newPrice = prompt('Edit price', price);

    if (newName) row.children[0].textContent = newName;
    if (newQty) row.children[3].textContent = newQty;
    if (newPrice) row.children[5].textContent = '$' + parseFloat(newPrice).toFixed(2);

    // Note: This demo edits only UI. For full persistence you'd call PUT/PATCH endpoint.
}

async function deleteItem(button) {
    if (!confirm('Delete this product?')) return;
    const row = button.closest('tr');
    const id = row.dataset.id;
    try {
        const res = await fetch(API_BASE + '/api/inventory/' + id, { method: 'DELETE' });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Delete failed');
        row.remove();
        alert('Deleted');
    } catch (err) {
        alert(err.message);
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    showPage('login-page');
});
