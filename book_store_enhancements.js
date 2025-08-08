/**
 * Classic Books Store Enhancements
 * 
 * This script adds interactive features to improve the book shopping experience:
 * - Quick view functionality
 * - Reading sample preview
 * - Book recommendation engine
 * - Reading list feature
 * - Search autocomplete
 */

// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
  // Initialize all enhancement features
  initQuickView();
  initReadingSamples();
  initRecommendationEngine();
  initReadingList();
  initSearchAutocomplete();
});

/**
 * Quick View Functionality
 * Allows customers to preview book details without leaving the collection page
 */
function initQuickView() {
  // Find all quick view buttons
  const quickViewButtons = document.querySelectorAll('.quick-view-button');
  
  if (!quickViewButtons.length) return;
  
  // Create modal container if it doesn't exist
  let quickViewModal = document.getElementById('quick-view-modal');
  if (!quickViewModal) {
    quickViewModal = document.createElement('div');
    quickViewModal.id = 'quick-view-modal';
    quickViewModal.className = 'book-quick-view-modal';
    quickViewModal.innerHTML = `
      <div class="quick-view-content">
        <button class="quick-view-close">&times;</button>
        <div class="quick-view-body"></div>
      </div>
    `;
    document.body.appendChild(quickViewModal);
    
    // Add close functionality
    const closeButton = quickViewModal.querySelector('.quick-view-close');
    closeButton.addEventListener('click', function() {
      quickViewModal.classList.remove('active');
    });
    
    // Close when clicking outside the modal content
    quickViewModal.addEventListener('click', function(e) {
      if (e.target === quickViewModal) {
        quickViewModal.classList.remove('active');
      }
    });
  }
  
  // Add click event to all quick view buttons
  quickViewButtons.forEach(button => {
    button.addEventListener('click', function(e) {
      e.preventDefault();
      
      const productUrl = this.getAttribute('data-product-url');
      const modalBody = quickViewModal.querySelector('.quick-view-body');
      
      // Show loading state
      modalBody.innerHTML = '<div class="quick-view-loading">Loading book details...</div>';
      quickViewModal.classList.add('active');
      
      // Fetch product details
      fetch(productUrl + '?view=quick-view')
        .then(response => response.text())
        .then(html => {
          modalBody.innerHTML = html;
          
          // Initialize quantity selector in quick view
          const quantityInput = modalBody.querySelector('.quick-view-quantity');
          if (quantityInput) {
            const decreaseBtn = modalBody.querySelector('.quantity-decrease');
            const increaseBtn = modalBody.querySelector('.quantity-increase');
            
            decreaseBtn.addEventListener('click', function() {
              if (quantityInput.value > 1) {
                quantityInput.value = parseInt(quantityInput.value) - 1;
              }
            });
            
            increaseBtn.addEventListener('click', function() {
              quantityInput.value = parseInt(quantityInput.value) + 1;
            });
          }
          
          // Initialize add to cart functionality
          const addToCartForm = modalBody.querySelector('.quick-view-add-form');
          if (addToCartForm) {
            addToCartForm.addEventListener('submit', function(e) {
              e.preventDefault();
              
              const formData = new FormData(addToCartForm);
              
              fetch('/cart/add.js', {
                method: 'POST',
                body: formData
              })
              .then(response => response.json())
              .then(data => {
                // Show success message
                const successMsg = document.createElement('div');
                successMsg.className = 'quick-view-success';
                successMsg.textContent = 'Book added to cart!';
                modalBody.appendChild(successMsg);
                
                // Update cart count
                updateCartCount();
                
                // Close modal after delay
                setTimeout(() => {
                  quickViewModal.classList.remove('active');
                }, 2000);
              })
              .catch(error => {
                console.error('Error adding to cart:', error);
                const errorMsg = document.createElement('div');
                errorMsg.className = 'quick-view-error';
                errorMsg.textContent = 'Could not add to cart. Please try again.';
                modalBody.appendChild(errorMsg);
              });
            });
          }
        })
        .catch(error => {
          console.error('Error loading quick view:', error);
          modalBody.innerHTML = '<div class="quick-view-error">Could not load book details. Please try again.</div>';
        });
    });
  });
}

/**
 * Reading Sample Preview
 * Allows customers to read a sample of the book before purchasing
 */
function initReadingSamples() {
  const sampleButtons = document.querySelectorAll('.book-sample-button');
  
  if (!sampleButtons.length) return;
  
  // Create sample reader modal if it doesn't exist
  let sampleModal = document.getElementById('book-sample-modal');
  if (!sampleModal) {
    sampleModal = document.createElement('div');
    sampleModal.id = 'book-sample-modal';
    sampleModal.className = 'book-sample-modal';
    sampleModal.innerHTML = `
      <div class="book-sample-content">
        <div class="book-sample-header">
          <h3 class="book-sample-title">Book Sample</h3>
          <button class="book-sample-close">&times;</button>
        </div>
        <div class="book-sample-pages"></div>
        <div class="book-sample-footer">
          <div class="book-sample-pagination">
            <button class="book-sample-prev" disabled>Previous Page</button>
            <span class="book-sample-page-number">Page 1 of 5</span>
            <button class="book-sample-next">Next Page</button>
          </div>
          <button class="book-sample-buy">Buy This Book</button>
        </div>
      </div>
    `;
    document.body.appendChild(sampleModal);
    
    // Add close functionality
    const closeButton = sampleModal.querySelector('.book-sample-close');
    closeButton.addEventListener('click', function() {
      sampleModal.classList.remove('active');
    });
    
    // Close when clicking outside the modal content
    sampleModal.addEventListener('click', function(e) {
      if (e.target === sampleModal) {
        sampleModal.classList.remove('active');
      }
    });
  }
  
  // Add click event to all sample buttons
  sampleButtons.forEach(button => {
    button.addEventListener('click', function(e) {
      e.preventDefault();
      
      const bookId = this.getAttribute('data-book-id');
      const bookTitle = this.getAttribute('data-book-title');
      const samplePages = this.getAttribute('data-sample-pages') || 5;
      const addToCartUrl = this.getAttribute('data-add-to-cart-url');
      
      // Update modal title
      const modalTitle = sampleModal.querySelector('.book-sample-title');
      modalTitle.textContent = bookTitle + ' - Sample';
      
      // Update buy button
      const buyButton = sampleModal.querySelector('.book-sample-buy');
      buyButton.setAttribute('data-add-to-cart-url', addToCartUrl);
      
      // Show loading state
      const pagesContainer = sampleModal.querySelector('.book-sample-pages');
      pagesContainer.innerHTML = '<div class="book-sample-loading">Loading sample pages...</div>';
      sampleModal.classList.add('active');
      
      // Simulate loading sample pages (in a real implementation, you would fetch from an API)
      setTimeout(() => {
        // Generate sample content
        let sampleContent = '';
        for (let i = 1; i <= samplePages; i++) {
          sampleContent += `
            <div class="book-sample-page" data-page="${i}" ${i > 1 ? 'style="display:none;"' : ''}>
              <div class="book-sample-page-content">
                <h4>Chapter ${i}</h4>
                <p>This is a sample of page ${i} for the book "${bookTitle}". In a real implementation, this would contain actual content from the book.</p>
                <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.</p>
                <p>Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.</p>
              </div>
            </div>
          `;
        }
        
        pagesContainer.innerHTML = sampleContent;
        
        // Initialize pagination
        let currentPage = 1;
        const totalPages = samplePages;
        const pageNumber = sampleModal.querySelector('.book-sample-page-number');
        const prevButton = sampleModal.querySelector('.book-sample-prev');
        const nextButton = sampleModal.querySelector('.book-sample-next');
        
        // Update page number display
        pageNumber.textContent = `Page ${currentPage} of ${totalPages}`;
        
        // Previous page button
        prevButton.addEventListener('click', function() {
          if (currentPage > 1) {
            // Hide current page
            const currentPageEl = pagesContainer.querySelector(`[data-page="${currentPage}"]`);
            currentPageEl.style.display = 'none';
            
            // Show previous page
            currentPage--;
            const prevPageEl = pagesContainer.querySelector(`[data-page="${currentPage}"]`);
            prevPageEl.style.display = 'block';
            
            // Update page number
            pageNumber.textContent = `Page ${currentPage} of ${totalPages}`;
            
            // Update button states
            nextButton.disabled = false;
            if (currentPage === 1) {
              prevButton.disabled = true;
            }
          }
        });
        
        // Next page button
        nextButton.addEventListener('click', function() {
          if (currentPage < totalPages) {
            // Hide current page
            const currentPageEl = pagesContainer.querySelector(`[data-page="${currentPage}"]`);
            currentPageEl.style.display = 'none';
            
            // Show next page
            currentPage++;
            const nextPageEl = pagesContainer.querySelector(`[data-page="${currentPage}"]`);
            nextPageEl.style.display = 'block';
            
            // Update page number
            pageNumber.textContent = `Page ${currentPage} of ${totalPages}`;
            
            // Update button states
            prevButton.disabled = false;
            if (currentPage === totalPages) {
              nextButton.disabled = true;
            }
          }
        });
        
        // Wholesale inquiry button
        buyButton.addEventListener('click', function() {
          // Open a contact form or redirect to wholesale inquiry page
          alert('Thank you for your interest in our wholesale program. Please contact us for pricing information.');
          // In a real implementation, you would redirect to a wholesale inquiry page
          // window.location.href = '/pages/wholesale-inquiry';
        });
      }, 1000);
    });
  });
}

/**
 * Book Recommendation Engine
 * Suggests books based on browsing history and current selection
 */
function initRecommendationEngine() {
  // Only initialize on product pages
  const productContainer = document.querySelector('.book-product-container');
  if (!productContainer) return;
  
  // Get current product ID
  const productId = document.querySelector('meta[property="product:id"]')?.content;
  if (!productId) return;
  
  // Get recently viewed books from localStorage
  let recentlyViewed = JSON.parse(localStorage.getItem('recentlyViewedBooks') || '[]');
  
  // Add current product to recently viewed if not already there
  if (!recentlyViewed.includes(productId)) {
    recentlyViewed.unshift(productId);
    // Keep only the last 10 items
    if (recentlyViewed.length > 10) {
      recentlyViewed = recentlyViewed.slice(0, 10);
    }
    localStorage.setItem('recentlyViewedBooks', JSON.stringify(recentlyViewed));
  }
  
  // Find the related books section
  const relatedBooksSection = document.querySelector('.related-books');
  if (!relatedBooksSection) return;
  
  // Add a recommendations section after related books
  const recommendationsSection = document.createElement('div');
  recommendationsSection.className = 'book-recommendations';
  recommendationsSection.innerHTML = `
    <h2>Recommended For You</h2>
    <div class="book-recommendations-grid">
      <div class="book-recommendations-loading">Finding recommendations for you...</div>
    </div>
  `;
  
  relatedBooksSection.after(recommendationsSection);
  
  // In a real implementation, you would fetch recommendations from an API
  // Here we'll simulate it with a timeout
  setTimeout(() => {
    const recommendationsGrid = recommendationsSection.querySelector('.book-recommendations-grid');
    
    // Simulate recommendations based on classic books
    const recommendations = [
      {
        title: 'Jane Eyre',
        author: 'Charlotte Brontë',
        image: 'https://upload.wikimedia.org/wikipedia/commons/9/9b/Jane_Eyre_title_page.jpg',
        url: '/products/jane-eyre',
        price: '$12.99'
      },
      {
        title: 'The Picture of Dorian Gray',
        author: 'Oscar Wilde',
        image: 'https://upload.wikimedia.org/wikipedia/commons/2/24/Lippincott_doriangray.jpg',
        url: '/products/the-picture-of-dorian-gray',
        price: '$11.99'
      },
      {
        title: 'Wuthering Heights',
        author: 'Emily Brontë',
        image: 'https://upload.wikimedia.org/wikipedia/commons/6/64/Houghton_Lowell_1238.5_%28A%29_-_Wuthering_Heights%2C_1847.jpg',
        url: '/products/wuthering-heights',
        price: '$13.99'
      },
      {
        title: 'Dracula',
        author: 'Bram Stoker',
        image: 'https://upload.wikimedia.org/wikipedia/commons/b/ba/Dracula1st.jpeg',
        url: '/products/dracula',
        price: '$14.99'
      }
    ];
    
    // Generate HTML for recommendations
    let recommendationsHTML = '';
    recommendations.forEach(book => {
      recommendationsHTML += `
        <div class="book-recommendation">
          <a href="${book.url}" class="book-recommendation-link">
            <img src="${book.image}" alt="${book.title}" class="book-recommendation-image">
            <h3 class="book-recommendation-title">${book.title}</h3>
            <p class="book-recommendation-author">${book.author}</p>
            <p class="book-recommendation-price">${book.price}</p>
          </a>
          <button class="book-recommendation-wholesale">Request Wholesale Info</button>
        </div>
      `;
    });
    
    recommendationsGrid.innerHTML = recommendationsHTML;
    
    // Add event listeners to "Request Wholesale Info" buttons
    const wholesaleButtons = recommendationsGrid.querySelectorAll('.book-recommendation-wholesale');
    wholesaleButtons.forEach(button => {
      button.addEventListener('click', function() {
        const bookTitle = this.parentElement.querySelector('.book-recommendation-title').textContent;
        alert(`Thank you for your interest in "${bookTitle}". Please contact us for wholesale pricing information.`);
        // In a real implementation, you would redirect to a wholesale inquiry page
        // window.location.href = '/pages/wholesale-inquiry';
      });
    });
  }, 1500);
}

/**
 * Reading List Feature
 * Allows customers to save books to a reading list for later
 */
function initReadingList() {
  // Get reading list from localStorage
  let readingList = JSON.parse(localStorage.getItem('bookReadingList') || '[]');
  
  // Find all "Add to Reading List" buttons
  const readingListButtons = document.querySelectorAll('.add-to-reading-list');
  
  if (!readingListButtons.length) return;
  
  // Update button states based on current reading list
  readingListButtons.forEach(button => {
    const productId = button.getAttribute('data-product-id');
    if (readingList.some(item => item.id === productId)) {
      button.classList.add('in-reading-list');
      button.textContent = 'In Reading List';
    }
  });
  
  // Add click event to all reading list buttons
  readingListButtons.forEach(button => {
    button.addEventListener('click', function(e) {
      e.preventDefault();
      
      const productId = this.getAttribute('data-product-id');
      const productTitle = this.getAttribute('data-product-title');
      const productAuthor = this.getAttribute('data-product-author');
      const productImage = this.getAttribute('data-product-image');
      const productUrl = this.getAttribute('data-product-url');
      
      // Check if product is already in reading list
      const inReadingList = readingList.some(item => item.id === productId);
      
      if (inReadingList) {
        // Remove from reading list
        readingList = readingList.filter(item => item.id !== productId);
        this.classList.remove('in-reading-list');
        this.textContent = 'Add to Reading List';
        
        // Show removal message
        const message = document.createElement('div');
        message.className = 'reading-list-message remove';
        message.textContent = `Removed "${productTitle}" from your reading list`;
        document.body.appendChild(message);
        
        setTimeout(() => {
          message.remove();
        }, 3000);
      } else {
        // Add to reading list
        readingList.push({
          id: productId,
          title: productTitle,
          author: productAuthor,
          image: productImage,
          url: productUrl,
          dateAdded: new Date().toISOString()
        });
        
        this.classList.add('in-reading-list');
        this.textContent = 'In Reading List';
        
        // Show addition message
        const message = document.createElement('div');
        message.className = 'reading-list-message add';
        message.textContent = `Added "${productTitle}" to your reading list`;
        document.body.appendChild(message);
        
        setTimeout(() => {
          message.remove();
        }, 3000);
      }
      
      // Save updated reading list to localStorage
      localStorage.setItem('bookReadingList', JSON.stringify(readingList));
      
      // Update reading list count in header if it exists
      const readingListCount = document.querySelector('.reading-list-count');
      if (readingListCount) {
        readingListCount.textContent = readingList.length;
        readingListCount.classList.toggle('hidden', readingList.length === 0);
      }
    });
  });
  
  // Create reading list page link in header if it doesn't exist
  const headerActions = document.querySelector('.header-actions');
  if (headerActions && !document.querySelector('.reading-list-link')) {
    const readingListLink = document.createElement('a');
    readingListLink.href = '/pages/reading-list';
    readingListLink.className = 'reading-list-link';
    readingListLink.innerHTML = `
      <span class="reading-list-icon">📚</span>
      <span class="reading-list-count ${readingList.length === 0 ? 'hidden' : ''}">${readingList.length}</span>
    `;
    headerActions.appendChild(readingListLink);
  }
}

/**
 * Search Autocomplete
 * Enhances the search functionality with book-specific autocomplete
 */
function initSearchAutocomplete() {
  const searchInput = document.querySelector('.search-input');
  if (!searchInput) return;
  
  // Create autocomplete container
  let autocompleteContainer = document.querySelector('.search-autocomplete');
  if (!autocompleteContainer) {
    autocompleteContainer = document.createElement('div');
    autocompleteContainer.className = 'search-autocomplete';
    searchInput.parentNode.appendChild(autocompleteContainer);
  }
  
  // Sample classic book titles for autocomplete
  const classicBooks = [
    'Pride and Prejudice',
    'Great Expectations',
    'Moby-Dick',
    'The Odyssey',
    'Frankenstein',
    'Jane Eyre',
    'Wuthering Heights',
    'The Picture of Dorian Gray',
    'Dracula',
    'The Adventures of Huckleberry Finn',
    'The Adventures of Tom Sawyer',
    'Little Women',
    'The Count of Monte Cristo',
    'War and Peace',
    'Crime and Punishment',
    'Anna Karenina',
    'The Brothers Karamazov',
    'Don Quixote',
    'Les Misérables',
    'The Scarlet Letter'
  ];
  
  // Add input event listener
  let debounceTimeout;
  searchInput.addEventListener('input', function() {
    clearTimeout(debounceTimeout);
    
    debounceTimeout = setTimeout(() => {
      const query = this.value.trim().toLowerCase();
      
      // Clear autocomplete if query is empty
      if (query.length < 2) {
        autocompleteContainer.innerHTML = '';
        autocompleteContainer.style.display = 'none';
        return;
      }
      
      // Filter books based on query
      const matchingBooks = classicBooks.filter(book => 
        book.toLowerCase().includes(query)
      ).slice(0, 5); // Limit to 5 results
      
      // Generate autocomplete HTML
      if (matchingBooks.length > 0) {
        let autocompleteHTML = '';
        matchingBooks.forEach(book => {
          autocompleteHTML += `
            <div class="autocomplete-item">
              <span class="autocomplete-icon">📖</span>
              <span class="autocomplete-text">${highlightMatch(book, query)}</span>
            </div>
          `;
        });
        
        autocompleteContainer.innerHTML = autocompleteHTML;
        autocompleteContainer.style.display = 'block';
        
        // Add click event to autocomplete items
        const autocompleteItems = autocompleteContainer.querySelectorAll('.autocomplete-item');
        autocompleteItems.forEach(item => {
          item.addEventListener('click', function() {
            const bookTitle = this.querySelector('.autocomplete-text').textContent;
            searchInput.value = bookTitle;
            autocompleteContainer.innerHTML = '';
            autocompleteContainer.style.display = 'none';
            
            // Submit the search form
            searchInput.closest('form').submit();
          });
        });
      } else {
        autocompleteContainer.innerHTML = '<div class="autocomplete-no-results">No matching books found</div>';
        autocompleteContainer.style.display = 'block';
      }
    }, 300); // Debounce for 300ms
  });
  
  // Hide autocomplete when clicking outside
  document.addEventListener('click', function(e) {
    if (!searchInput.contains(e.target) && !autocompleteContainer.contains(e.target)) {
      autocompleteContainer.innerHTML = '';
      autocompleteContainer.style.display = 'none';
    }
  });
  
  // Helper function to highlight matching text
  function highlightMatch(text, query) {
    const lowerText = text.toLowerCase();
    const lowerQuery = query.toLowerCase();
    const index = lowerText.indexOf(lowerQuery);
    
    if (index >= 0) {
      const before = text.substring(0, index);
      const match = text.substring(index, index + query.length);
      const after = text.substring(index + query.length);
      return before + '<strong>' + match + '</strong>' + after;
    }
    
    return text;
  }
}

/**
 * Helper function to update cart count
 */
function updateCartCount() {
  fetch('/cart.js')
    .then(response => response.json())
    .then(cart => {
      const cartCount = document.querySelector('.cart-count');
      if (cartCount) {
        cartCount.textContent = cart.item_count;
        cartCount.classList.toggle('hidden', cart.item_count === 0);
      }
    })
    .catch(error => console.error('Error updating cart count:', error));
}