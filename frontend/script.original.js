let currentUser = null;
let currentPage = 'login';

function showPage(pageId) {
    // Hide all pages
    const pages = ['login-page', 'dashboard-page', 'inventory-page-employee', 'inventory-page-manager', 'inventory-page-admin', 'add-product-page', 'reports-page', 'settings-page'];
    pages.forEach(page => {
        const element = document.getElementById(page);
        if (element) element.classList.add('hidden');
    });
    
    // Show selected page
    const targetPage = document.getElementById(pageId);
    if (targetPage) {
        targetPage.classList.remove('hidden');
        currentPage = pageId;
    }

    // Update navigation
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
    }
}

function updateNavigation(pageId) {
    // Remove active class from all nav items
    const navItems = ['nav-dashboard', 'nav-inventory', 'nav-reports', 'nav-settings'];
    navItems.forEach(item => {
        const element = document.getElementById(item);
        if (element) {
            element.classList.remove('nav-active');
            element.classList.add('text-gray-500', 'hover:text-gray-700');
            element.classList.remove('text-indigo-600');
        }
    });

    // Add active class to current nav item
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

function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const role = document.getElementById('role').value;
    
    if (!email || !password) {
        alert('Please fill in all fields');
        return;
    }
    
    // Simulate login process
    const button = event.target.querySelector('button[type="submit"]');
    const originalText = button.innerHTML;
    
    button.innerHTML = '<svg class="animate-spin w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="m4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>Signing In...';
    button.disabled = true;
    
    setTimeout(() => {
        currentUser = {
            email: email,
            role: role,
            name: email.split('@')[0] || email
        };
        
        // Update user info in dashboard
        document.getElementById('user-name').textContent = currentUser.name;
        document.getElementById('user-role').textContent = currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1);
        
        // Show/hide navigation elements
        document.getElementById('login-nav').style.display = 'none';
        document.getElementById('main-nav').style.display = 'flex';
        document.getElementById('user-menu').style.display = 'flex';
        
        // Show dashboard
        showPage('dashboard-page');
        
        button.innerHTML = originalText;
        button.disabled = false;
    }, 1500);
}

function logout() {
    currentUser = null;
    
    // Reset form
    document.getElementById('email').value = '';
    document.getElementById('password').value = '';
    
    // Show/hide navigation elements
    document.getElementById('login-nav').style.display = 'flex';
    document.getElementById('main-nav').style.display = 'none';
    document.getElementById('user-menu').style.display = 'none';
    
    // Show login page
    showPage('login-page');
}

function showForgotPassword() {
    alert('Forgot Password functionality would redirect to password reset page.\n\nIn a real application, this would:\n• Send reset email\n• Provide security questions\n• Allow password recovery');
}

function showCreateAdmin() {
    alert('Create Admin Account functionality would redirect to admin setup page.\n\nThis is typically used for:\n• Initial system setup\n• First-time installation\n• Creating the primary administrator');
}

function showAddProductForm() {
    showPage('add-product-page');
}

function goBackToInventory() {
    showInventoryPage();
}

function addNewProduct(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const productData = {
        name: formData.get('product-name'),
        sku: formData.get('product-sku'),
        category: formData.get('product-category'),
        price: parseFloat(formData.get('product-price')),
        quantity: parseInt(formData.get('product-quantity')),
        minStock: parseInt(formData.get('product-min-stock')) || 0,
        description: formData.get('product-description')
    };
    
    // Determine status based on quantity
    let status = 'In Stock';
    let statusClass = 'bg-green-100 text-green-800';
    
    if (productData.quantity === 0) {
        status = 'Out of Stock';
        statusClass = 'bg-red-100 text-red-800';
    } else if (productData.quantity <= productData.minStock) {
        status = 'Low Stock';
        statusClass = 'bg-yellow-100 text-yellow-800';
    } else if (productData.quantity <= 5) {
        status = 'Critical';
        statusClass = 'bg-red-100 text-red-800';
    }
    
    // Add to appropriate table based on user role
    const tableId = currentUser.role === 'admin' ? 'admin-inventory-table' : 'manager-inventory-table';
    const table = document.getElementById(tableId);
    
    if (table) {
        const tbody = table.querySelector('tbody');
        const newRow = document.createElement('tr');
        newRow.className = 'hover:bg-gray-50';
        
        let actionsHtml = '';
        if (currentUser.role === 'admin') {
            actionsHtml = `
                <button onclick="editItem(this)" class="text-indigo-600 hover:text-indigo-900 mr-3">Edit</button>
                <button onclick="deleteItem(this)" class="text-red-600 hover:text-red-900">Delete</button>
            `;
        } else if (currentUser.role === 'manager') {
            actionsHtml = `
                <button onclick="editItem(this)" class="text-indigo-600 hover:text-indigo-900 mr-3">Edit</button>
            `;
        }
        
        newRow.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">${productData.name}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${productData.sku}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${productData.category}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${productData.quantity}</td>
            <td class="px-6 py-4 whitespace-nowrap">
                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusClass}">${status}</span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">$${productData.price.toFixed(2)}</td>
            <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                ${actionsHtml}
            </td>
        `;
        
        tbody.appendChild(newRow);
    }
    
    // Reset form
    event.target.reset();
    
    // Show success message and go back
    alert(`${productData.name} has been successfully added to your inventory!`);
    goBackToInventory();
}

function editItem(button) {
    const row = button.closest('tr');
    const cells = row.querySelectorAll('td');
    
    const currentName = cells[0].textContent;
    const currentQuantity = cells[3].textContent;
    const currentPrice = cells[5].textContent.replace('$', '');
    
    const newName = prompt('Edit product name:', currentName);
    if (newName && newName !== currentName) {
        cells[0].textContent = newName;
    }
    
    const newQuantity = prompt('Edit quantity:', currentQuantity);
    if (newQuantity && !isNaN(newQuantity) && newQuantity !== currentQuantity) {
        const qty = parseInt(newQuantity);
        cells[3].textContent = qty;
        
        // Update status based on new quantity
        const statusCell = cells[4].querySelector('span');
        if (qty === 0) {
            statusCell.className = 'px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800';
            statusCell.textContent = 'Out of Stock';
        } else if (qty <= 5) {
            statusCell.className = 'px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800';
            statusCell.textContent = 'Critical';
        } else if (qty <= 15) {
            statusCell.className = 'px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800';
            statusCell.textContent = 'Low Stock';
        } else {
            statusCell.className = 'px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800';
            statusCell.textContent = 'In Stock';
        }
    }
    
    const newPrice = prompt('Edit price:', currentPrice);
    if (newPrice && !isNaN(newPrice) && newPrice !== currentPrice) {
        cells[5].textContent = `$${parseFloat(newPrice).toFixed(2)}`;
    }
}

function deleteItem(button) {
    const row = button.closest('tr');
    const productName = row.querySelector('td').textContent;
    
    if (confirm(`Are you sure you want to delete "${productName}" from the inventory?\n\nThis action cannot be undone.`)) {
        row.remove();
        alert(`${productName} has been removed from your inventory.`);
    }
}

function exportInventory() {
    alert('Export functionality would generate a CSV/Excel file with all inventory data.\n\nThis feature would include:\n• All product details\n• Current stock levels\n• Pricing information\n• Category breakdown');
}

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    showPage('login-page');
});
// Show or hide Manage Employees section based on role
const manageSection = document.getElementById('manage-employees-section');
if (manageSection) {
    if (currentUser.role === 'admin') {
        manageSection.style.display = 'block';
    } else {
        manageSection.style.display = 'none';
    }
}
