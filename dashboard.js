// Global variables
let allProducts = [];
let filteredProducts = [];
let currentPage = 1;
let pageSize = 10;
let currentSort = { field: null, order: null }; // 'asc' or 'desc'

// Fetch products from API
async function loadProducts() {
    const loadingSpinner = document.getElementById('loadingSpinner');
    const tableContainer = document.getElementById('tableContainer');
    const errorMessage = document.getElementById('errorMessage');
    const noData = document.getElementById('noData');

    try {
        // Show loading state
        loadingSpinner.classList.add('active');
        tableContainer.style.display = 'none';
        errorMessage.classList.remove('active');
        noData.textContent = '';

        // Fetch data from API
        const response = await fetch('https://api.escuelajs.co/api/v1/products');
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const products = await response.json();

        // Hide loading spinner
        loadingSpinner.classList.remove('active');

        if (!products || products.length === 0) {
            noData.textContent = 'No products found.';
            noData.style.display = 'block';
            return;
        }

        // Store products globally
        allProducts = products;
        filteredProducts = [...products];

        // Reset to first page
        currentPage = 1;

        // Display products
        displayProducts();

        console.log(`Loaded ${products.length} products successfully`);

    } catch (error) {
        console.error('Error loading products:', error);
        loadingSpinner.classList.remove('active');
        errorMessage.textContent = `Error loading products: ${error.message}`;
        errorMessage.classList.add('active');
        noData.textContent = '';
    }
}

// Display products with pagination
function displayProducts() {
    const tableBody = document.getElementById('tableBody');
    const tableContainer = document.getElementById('tableContainer');
    const noData = document.getElementById('noData');
    const paginationContainer = document.getElementById('paginationContainer');

    // Clear table body
    tableBody.innerHTML = '';

    if (filteredProducts.length === 0) {
        tableContainer.style.display = 'none';
        paginationContainer.style.display = 'none';
        noData.textContent = 'No products found matching your search.';
        noData.style.display = 'block';
        return;
    }

    noData.style.display = 'none';

    // Calculate pagination
    const totalPages = Math.ceil(filteredProducts.length / pageSize);
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = Math.min(startIndex + pageSize, filteredProducts.length);

    // Get products for current page
    const productsToDisplay = filteredProducts.slice(startIndex, endIndex);

    // Populate table with products
    productsToDisplay.forEach(product => {
        const row = createProductRow(product);
        tableBody.appendChild(row);
    });

    // Show table
    tableContainer.style.display = 'block';

    // Update pagination controls
    updatePaginationControls(totalPages, startIndex, endIndex);
}

// Update pagination controls
function updatePaginationControls(totalPages, startIndex, endIndex) {
    const paginationContainer = document.getElementById('paginationContainer');
    const paginationInfo = document.getElementById('paginationInfo');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');

    if (totalPages <= 1) {
        paginationContainer.style.display = 'none';
        return;
    }

    paginationContainer.style.display = 'flex';

    // Update info text
    paginationInfo.textContent = `Page ${currentPage} of ${totalPages} (Showing ${startIndex + 1}-${endIndex} of ${filteredProducts.length} products)`;

    // Update button states
    prevBtn.disabled = currentPage === 1;
    nextBtn.disabled = currentPage === totalPages;
}

// Change page
function changePage(direction) {
    const totalPages = Math.ceil(filteredProducts.length / pageSize);
    const newPage = currentPage + direction;

    if (newPage >= 1 && newPage <= totalPages) {
        currentPage = newPage;
        displayProducts();
        
        // Scroll to top of table
        document.getElementById('tableContainer').scrollIntoView({ behavior: 'smooth' });
    }
}

// Search products by title
function searchProducts() {
    const searchInput = document.getElementById('searchInput');
    const searchTerm = searchInput.value.toLowerCase().trim();

    if (!searchTerm) {
        filteredProducts = [...allProducts];
    } else {
        filteredProducts = allProducts.filter(product => 
            product.title && product.title.toLowerCase().includes(searchTerm)
        );
    }

    // Apply current sort if exists
    if (currentSort.field) {
        applySorting(currentSort.field, currentSort.order);
    }

    // Reset to first page
    currentPage = 1;
    displayProducts();
}

// Change page size
function changePageSize() {
    const pageSizeSelect = document.getElementById('pageSizeSelect');
    pageSize = parseInt(pageSizeSelect.value);
    currentPage = 1;
    displayProducts();
}

// Toggle sort
function toggleSort(field) {
    if (currentSort.field === field) {
        // Toggle order
        if (currentSort.order === 'asc') {
            currentSort.order = 'desc';
        } else if (currentSort.order === 'desc') {
            // Reset sort
            currentSort.field = null;
            currentSort.order = null;
            filteredProducts = [...allProducts];
            
            // Reapply search if exists
            const searchInput = document.getElementById('searchInput');
            if (searchInput.value.trim()) {
                searchProducts();
                return;
            }
        } else {
            currentSort.order = 'asc';
        }
    } else {
        // New field
        currentSort.field = field;
        currentSort.order = 'asc';
    }

    // Apply sorting
    if (currentSort.field) {
        applySorting(field, currentSort.order);
    }

    // Update icons
    updateSortIcons();

    // Reset to first page and display
    currentPage = 1;
    displayProducts();
}

// Apply sorting
function applySorting(field, order) {
    filteredProducts.sort((a, b) => {
        let valueA, valueB;

        if (field === 'price') {
            valueA = a.price || 0;
            valueB = b.price || 0;
        } else if (field === 'title') {
            valueA = (a.title || '').toLowerCase();
            valueB = (b.title || '').toLowerCase();
        }

        if (order === 'asc') {
            return valueA > valueB ? 1 : valueA < valueB ? -1 : 0;
        } else {
            return valueA < valueB ? 1 : valueA > valueB ? -1 : 0;
        }
    });
}

// Update sort icons
function updateSortIcons() {
    const sortTitleIcon = document.getElementById('sortTitleIcon');
    const sortPriceIcon = document.getElementById('sortPriceIcon');

    // Reset icons
    sortTitleIcon.textContent = '⇅';
    sortPriceIcon.textContent = '⇅';

    // Update active icon
    if (currentSort.field === 'title') {
        sortTitleIcon.textContent = currentSort.order === 'asc' ? '↑' : '↓';
    } else if (currentSort.field === 'price') {
        sortPriceIcon.textContent = currentSort.order === 'asc' ? '↑' : '↓';
    }
}

// Create a product row with description tooltip
function createProductRow(product) {
    const row = document.createElement('tr');
    row.className = 'product-row clickable-row';
    
    // Add click event to open detail modal
    row.addEventListener('click', () => openDetailModal(product));

    // Format price
    const formattedPrice = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(product.price || 0);

    // Get first image
    const imageUrl = product.images && product.images.length > 0 
        ? product.images[0] 
        : 'https://via.placeholder.com/60x60?text=No+Image';

    // Clean description (remove HTML tags if any, and limit length for tooltip)
    const description = cleanDescription(product.description || 'No description available');
    const truncatedDescription = description.length > 200 
        ? description.substring(0, 200) + '...' 
        : description;

    row.innerHTML = `
        <td class="product-id">${product.id}</td>
        <td class="product-title">${escapeHtml(product.title || 'N/A')}</td>
        <td class="product-price">${formattedPrice}</td>
        <td>
            <span class="product-category">
                ${escapeHtml(product.category?.name || 'Unknown')}
            </span>
        </td>
        <td>
            <img 
                src="${imageUrl}" 
                alt="${escapeHtml(product.title || 'Product')}" 
                class="product-image"
                onerror="this.src='https://via.placeholder.com/60x60?text=Image+Error'"
            />
        </td>
        <div class="product-description-tooltip">
            <strong>Description:</strong><br/>
            ${escapeHtml(truncatedDescription)}
        </div>
    `;

    return row;
}

// Clean HTML tags from description
function cleanDescription(description) {
    if (!description) return '';
    
    // Remove HTML tags
    let cleaned = description.replace(/<[^>]*>/g, '');
    
    // Decode HTML entities
    cleaned = cleaned
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#039;/g, "'");
    
    // Trim whitespace
    cleaned = cleaned.trim();
    
    return cleaned;
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Load products when page is ready
document.addEventListener('DOMContentLoaded', function() {
    loadProducts();

    // Add event listener for search input (onChange)
    const searchInput = document.getElementById('searchInput');
    searchInput.addEventListener('input', searchProducts);

    // Add event listener for page size select
    const pageSizeSelect = document.getElementById('pageSizeSelect');
    pageSizeSelect.addEventListener('change', changePageSize);
});

// Export current view to CSV
function exportToCSV() {
    // Get products currently displayed on the page
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = Math.min(startIndex + pageSize, filteredProducts.length);
    const productsToExport = filteredProducts.slice(startIndex, endIndex);

    if (productsToExport.length === 0) {
        alert('No products to export!');
        return;
    }

    // CSV Headers
    const headers = ['ID', 'Title', 'Price', 'Category', 'Description', 'Image URL'];
    
    // CSV Rows
    const rows = productsToExport.map(product => {
        return [
            product.id || '',
            escapeCsvValue(product.title || ''),
            product.price || 0,
            escapeCsvValue(product.category?.name || ''),
            escapeCsvValue(cleanDescription(product.description || '')),
            product.images && product.images.length > 0 ? product.images[0] : ''
        ];
    });

    // Combine headers and rows
    const csvContent = [
        headers.join(','),
        ...rows.map(row => row.join(','))
    ].join('\n');

    // Create blob and download
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `products_page_${currentPage}_${new Date().toISOString().slice(0, 10)}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    console.log(`Exported ${productsToExport.length} products from page ${currentPage}`);
}

// Escape CSV values to handle commas, quotes, and newlines
function escapeCsvValue(value) {
    if (value === null || value === undefined) {
        return '';
    }
    
    // Convert to string
    value = String(value);
    
    // If value contains comma, quote, or newline, wrap in quotes and escape quotes
    if (value.includes(',') || value.includes('"') || value.includes('\n') || value.includes('\r')) {
        value = '"' + value.replace(/"/g, '""') + '"';
    }
    
    return value;
}

// Open detail modal
function openDetailModal(product) {
    const modal = new bootstrap.Modal(document.getElementById('detailModal'));
    
    // Populate form with product data
    document.getElementById('editId').value = product.id;
    document.getElementById('editTitle').value = product.title || '';
    document.getElementById('editPrice').value = product.price || 0;
    document.getElementById('editDescription').value = cleanDescription(product.description || '');
    document.getElementById('editCategory').value = product.category?.id || '';
    document.getElementById('editCategoryName').textContent = product.category?.name || 'Unknown';
    
    // Handle images
    const imageUrls = product.images || [];
    document.getElementById('editImages').value = imageUrls.join(', ');
    
    // Display main image
    const mainImage = document.getElementById('detailImage');
    mainImage.src = imageUrls[0] || 'https://via.placeholder.com/400x300?text=No+Image';
    mainImage.onerror = function() {
        this.src = 'https://via.placeholder.com/400x300?text=Image+Error';
    };
    
    // Display image gallery
    const gallery = document.getElementById('detailImageGallery');
    gallery.innerHTML = '';
    imageUrls.forEach((url, index) => {
        if (index > 0) { // Skip first image as it's already shown as main
            const img = document.createElement('img');
            img.src = url;
            img.className = 'thumbnail-img';
            img.alt = `Image ${index + 1}`;
            img.onclick = function() {
                mainImage.src = url;
            };
            img.onerror = function() {
                this.src = 'https://via.placeholder.com/50x50?text=Error';
            };
            gallery.appendChild(img);
        }
    });
    
    modal.show();
}

// Open create modal
function openCreateModal() {
    const modal = new bootstrap.Modal(document.getElementById('createModal'));
    
    // Clear form
    document.getElementById('createForm').reset();
    
    modal.show();
}

// Create new product
async function createProduct() {
    const title = document.getElementById('createTitle').value.trim();
    const price = parseFloat(document.getElementById('createPrice').value);
    const description = document.getElementById('createDescription').value.trim();
    const categoryId = parseInt(document.getElementById('createCategory').value);
    const imagesText = document.getElementById('createImages').value.trim();
    
    // Validate inputs
    if (!title) {
        alert('Please enter a title!');
        return;
    }
    
    if (!price || price <= 0 || isNaN(price)) {
        alert('Please enter a valid price greater than 0!');
        return;
    }
    
    if (!description) {
        alert('Please enter a description!');
        return;
    }
    
    if (!categoryId || categoryId < 1 || categoryId > 5 || isNaN(categoryId)) {
        alert('Please enter a valid category ID (1-5)!');
        return;
    }
    
    if (!imagesText) {
        alert('Please provide at least one image URL!');
        return;
    }
    
    // Parse images - ensure they are valid URLs
    const images = imagesText.split(',').map(url => url.trim()).filter(url => {
        if (!url) return false;
        // Basic URL validation
        try {
            new URL(url);
            return true;
        } catch (e) {
            return false;
        }
    });
    
    if (images.length === 0) {
        alert('Please provide at least one valid image URL!\nExample: https://example.com/image.jpg');
        return;
    }
    
    // Prepare data - match exact API format
    const productData = {
        title: title,
        price: price,
        description: description,
        categoryId: categoryId,
        images: images
    };
    
    console.log('Sending product data:', productData);
    
    // Get button element
    const createBtnSelector = document.querySelector('#createModal .btn-success');
    const originalBtnHtml = createBtnSelector.innerHTML;
    
    try {
        // Show loading state
        createBtnSelector.disabled = true;
        createBtnSelector.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Creating...';
        
        const response = await fetch('https://api.escuelajs.co/api/v1/products/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(productData)
        });
        
        const responseData = await response.json();
        
        if (!response.ok) {
            console.error('API Error Response:', responseData);
            throw new Error(responseData.message || `HTTP error! status: ${response.status}`);
        }
        
        console.log('Product created successfully:', responseData);
        
        // Reset button
        createBtnSelector.disabled = false;
        createBtnSelector.innerHTML = originalBtnHtml;
        
        // Close modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('createModal'));
        modal.hide();
        
        // Clear form
        document.getElementById('createForm').reset();
        
        // Show success message
        alert(`Product "${responseData.title}" created successfully! ID: ${responseData.id}`);
        
        // Reload products to show the new one
        await loadProducts();
        
    } catch (error) {
        console.error('Error creating product:', error);
        let errorMsg = 'Failed to create product: ' + error.message;
        
        if (error.message.includes('UNIQUE constraint') || error.message.includes('slug')) {
            errorMsg = 'This product title already exists! Please use a different title.\n\nThe title must be unique because it generates a unique URL (slug).';
        } else if (error.message.includes('400')) {
            errorMsg += '\n\nPlease check:\n- All fields are filled correctly\n- Category ID is between 1-5\n- Image URLs are valid (start with http:// or https://)';
        }
        
        alert(errorMsg);
        
        // Reset button on error
        createBtnSelector.disabled = false;
        createBtnSelector.innerHTML = originalBtnHtml;
    }
}

// Update product
async function updateProduct() {
    const id = document.getElementById('editId').value;
    const title = document.getElementById('editTitle').value.trim();
    const price = parseFloat(document.getElementById('editPrice').value);
    const description = document.getElementById('editDescription').value.trim();
    const categoryId = parseInt(document.getElementById('editCategory').value);
    const imagesText = document.getElementById('editImages').value.trim();
    
    // Validate inputs
    if (!title || !price || !description || !categoryId) {
        alert('Please fill in all required fields!');
        return;
    }
    
    // Parse images
    const images = imagesText ? imagesText.split(',').map(url => url.trim()).filter(url => url) : [];
    
    // Prepare data
    const productData = {
        title: title,
        price: price,
        description: description,
        categoryId: categoryId
    };
    
    if (images.length > 0) {
        productData.images = images;
    }
    
    // Get button element
    const saveBtnSelector = document.querySelector('#detailModal .btn-primary');
    const originalBtnHtml = saveBtnSelector.innerHTML;
    
    try {
        // Show loading state
        saveBtnSelector.disabled = true;
        saveBtnSelector.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Saving...';
        
        const response = await fetch(`https://api.escuelajs.co/api/v1/products/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(productData)
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const updatedProduct = await response.json();
        
        console.log('Product updated successfully:', updatedProduct);
        
        // Reset button
        saveBtnSelector.disabled = false;
        saveBtnSelector.innerHTML = originalBtnHtml;
        
        // Close modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('detailModal'));
        modal.hide();
        
        // Show success message
        alert(`Product "${updatedProduct.title}" updated successfully!`);
        
        // Reload products to reflect changes
        await loadProducts();
        
    } catch (error) {
        console.error('Error updating product:', error);
        alert(`Failed to update product: ${error.message}`);
        
        // Reset button on error
        saveBtnSelector.disabled = false;
        saveBtnSelector.innerHTML = originalBtnHtml;
    }
}

// Optional: Add refresh button functionality (if button is added to HTML)
function refreshProducts() {
    loadProducts();
}
