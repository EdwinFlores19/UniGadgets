/*
  UniGadgets - Lógica del E-commerce
  Este archivo maneja toda la interactividad de la página:
  - Mostrar/Ocultar el carrito de compras.
  - Cargar productos dinámicamente.
  - Filtrar productos por categoría.
  - Agregar productos al carrito.
  - Actualizar el carrito (items, cantidades, total).
  - Eliminar productos del carrito.
*/

document.addEventListener('DOMContentLoaded', () => {
    
    const cartShop = document.getElementById('cart-shop');
    const cart = document.getElementById('cart');
    const cartClose = document.getElementById('cart-close');

    // Mostrar carrito
    if (cartShop) {
        cartShop.addEventListener('click', () => {
            cart.classList.add('show-cart');
        });
    }

    // Ocultar carrito
    if (cartClose) {
        cartClose.addEventListener('click', () => {
            cart.classList.remove('show-cart');
        });
    }

    // --- LÓGICA PRINCIPAL ---
    const productsContainer = document.getElementById('products-container');
    const cartContainer = document.getElementById('cart-container');
    const cartCount = document.getElementById('cart-count');
    const itemsCount = document.getElementById('items-count');
    const cartTotal = document.getElementById('cart-total');

    let cartItems = []; // Array para almacenar los productos del carrito

    // Base de datos de productos
    const productsDB = [
        {
            id: 1,
            name: 'Power Bank 10000mAh',
            price: 89.90,
            image: 'https://placehold.co/400x400/F5F5F7/1D1D1F?text=Power+Bank',
            category: 'tech',
            stock: 10
        },
        {
            id: 2,
            name: 'Cargador Inalámbrico',
            price: 65.50,
            image: 'https://placehold.co/400x400/F5F5F7/1D1D1F?text=Wireless+Charger',
            category: 'tech',
            stock: 15
        },
        {
            id: 3,
            name: 'Funda para Laptop 15"',
            price: 75.00,
            image: 'https://placehold.co/400x400/F5F5F7/1D1D1F?text=Funda+Laptop',
            category: 'accesorios',
            stock: 20
        },
        {
            id: 4,
            name: 'PopSocket de Diseño',
            price: 25.00,
            image: 'https://placehold.co/400x400/F5F5F7/1D1D1F?text=PopSocket',
            category: 'accesorios',
            stock: 30
        },
        {
            id: 5,
            name: 'Tomatodo Acero Inox.',
            price: 55.00,
            image: 'https://placehold.co/400x400/F5F5F7/1D1D1F?text=Tomatodo',
            category: 'accesorios',
            stock: 25
        },
        {
            id: 6,
            name: 'Gorra Bordada "Uni"',
            price: 45.00,
            image: 'https://placehold.co/400x400/F5F5F7/1D1D1F?text=Gorra',
            category: 'moda',
            stock: 18
        },
        {
            id: 7,
            name: 'Medias de Diseño',
            price: 22.90,
            image: 'https://placehold.co/400x400/F5F5F7/1D1D1F?text=Medias',
            category: 'moda',
            stock: 40
        },
        {
            id: 8,
            name: 'Kit Cuidado Personal',
            price: 35.00,
            image: 'https://placehold.co/400x400/F5F5F7/1D1D1F?text=Kit+Cuidado',
            category: 'accesorios',
            stock: 12
        },
        {
            id: 9,
            name: 'Cadena Acero Inoxidable',
            price: 50.00,
            image: 'https://placehold.co/400x400/F5F5F7/1D1D1F?text=Cadena',
            category: 'moda',
            stock: 22
        },
        {
            id: 10,
            name: 'Organizador de Escritorio',
            price: 48.00,
            image: 'https://placehold.co/400x400/F5F5F7/1D1D1F?text=Organizador',
            category: 'tech',
            stock: 16
        }
    ];

    // Función para renderizar los productos en la página
    function renderProducts(items) {
        let html = '';
        items.forEach(product => {
            html += `
            <article class="products__card ${product.category}">
                <img src="${product.image}" alt="${product.name}" class="products__img">
                <h3 class="products__title">${product.name}</h3>
                <span class="products__price">S/ ${product.price.toFixed(2)}</span>
                <button class="products__button" data-id="${product.id}">
                    <i class='bx bx-plus'></i>
                </button>
            </article>
            `;
        });
        productsContainer.innerHTML = html;
    }

    // Función para renderizar el carrito
    function renderCart() {
        let html = '';
        if (cartItems.length === 0) {
            cartContainer.innerHTML = `
            <article class="cart__card-empty">
                <p>Tu carrito está vacío</p>
            </article>`;
            updateCartInfo();
            return;
        }

        cartItems.forEach(item => {
            const productData = productsDB.find(p => p.id === item.id);
            html += `
            <article class="cart__card">
                <div class="cart__img-container">
                    <img src="${productData.image}" alt="${productData.name}" class="cart__img">
                </div>
                <div class="cart__details">
                    <h3 class="cart__title">${productData.name}</h3>
                    <span class="cart__price">S/ ${productData.price.toFixed(2)}</span>
                    <div class="cart__amount">
                        <div class="cart__amount-content">
                            <span class="cart__amount-box" data-id="${item.id}" data-action="decrease">
                                <i class='bx bx-minus'></i>
                            </span>
                            <span class="cart__amount-number">${item.quantity}</span>
                            <span class="cart__amount-box" data-id="${item.id}" data-action="increase">
                                <i class='bx bx-plus'></i>
                            </span>
                        </div>
                    </div>
                </div>
                <i class='bx bx-trash-alt cart__trash' data-id="${item.id}"></i>
            </article>
            `;
        });

        cartContainer.innerHTML = html;
        updateCartInfo();
    }

    // Función para actualizar la información del carrito (contador y total)
    function updateCartInfo() {
        const totalItems = cartItems.reduce((acc, item) => acc + item.quantity, 0);
        const totalCost = cartItems.reduce((acc, item) => {
            const productData = productsDB.find(p => p.id === item.id);
            return acc + (productData.price * item.quantity);
        }, 0);

        cartCount.textContent = totalItems;
        itemsCount.textContent = totalItems;
        cartTotal.textContent = `S/ ${totalCost.toFixed(2)}`;
    }

    // Función para agregar un producto al carrito
    function addToCart(productId) {
        const productInCart = cartItems.find(item => item.id === productId);
        const productData = productsDB.find(p => p.id === productId);

        if (productInCart) {
            if(productInCart.quantity < productData.stock) {
                productInCart.quantity++;
            } else {
                alert('No hay más stock de este producto.');
            }
        } else {
            cartItems.push({ id: productId, quantity: 1 });
        }
        renderCart();
    }
    
    // Función para manejar las acciones del carrito (aumentar, disminuir, eliminar)
    function handleCartActions(e) {
        if (e.target.classList.contains('cart__amount-box')) {
            const id = parseInt(e.target.dataset.id);
            const action = e.target.dataset.action;
            const itemInCart = cartItems.find(item => item.id === id);
            const productData = productsDB.find(p => p.id === id);

            if (action === 'increase') {
                if(itemInCart.quantity < productData.stock) {
                    itemInCart.quantity++;
                } else {
                    alert('No hay más stock de este producto.');
                }
            } else if (action === 'decrease') {
                if (itemInCart.quantity > 1) {
                    itemInCart.quantity--;
                } else {
                    // Si la cantidad es 1, se elimina el producto
                    cartItems = cartItems.filter(item => item.id !== id);
                }
            }
        }

        if (e.target.classList.contains('cart__trash')) {
            const id = parseInt(e.target.dataset.id);
            cartItems = cartItems.filter(item => item.id !== id);
        }
        
        renderCart();
    }

    // Event Listeners
    // Para agregar productos desde la lista
    productsContainer.addEventListener('click', (e) => {
        if (e.target.closest('.products__button')) {
            const productId = parseInt(e.target.closest('.products__button').dataset.id);
            addToCart(productId);
        }
    });

    // Para acciones dentro del carrito
    cartContainer.addEventListener('click', handleCartActions);
    
    // Lógica de filtrado
    const filterButtons = document.querySelectorAll('.filters__button');
    filterButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            // Manejar clase activa
            filterButtons.forEach(btn => btn.classList.remove('filter-active'));
            e.currentTarget.classList.add('filter-active');

            const filter = e.currentTarget.dataset.filter;
            const productCards = document.querySelectorAll('.products__card');
            
            productCards.forEach(card => {
                if (filter === 'all' || card.classList.contains(filter.substring(1))) {
                    card.style.display = 'block';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });


    // Carga inicial
    renderProducts(productsDB);
    renderCart();
});
