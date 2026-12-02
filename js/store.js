(function () {
  "use strict";

  var config = window.SMART_TECH_CONFIG || {};
  var products = [];
  var cart = [];
  var toastTimer;
  var currency = new Intl.NumberFormat("es-SV", { style: "currency", currency: "USD" });
  var imageFallback = "assets/icons/product-placeholder.svg";

  function bySelector(selector, root) {
    return (root || document).querySelector(selector);
  }

  function all(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }

  function formatPrice(cents) {
    return currency.format(cents / 100);
  }

  function productPrice(product) {
    return Number.isSafeInteger(product.priceCents) && product.priceCents > 0
      ? formatPrice(product.priceCents)
      : "Consultar precio";
  }

  function productAvailability(product) {
    if (product.available === true) return "Disponible";
    if (product.available === false) return "Agotado";
    return "Consultar disponibilidad";
  }

  function productCanBeAdded(product) {
    return product.available !== false;
  }

  function hasConfirmedPrice(product) {
    return Number.isSafeInteger(product.priceCents) && product.priceCents > 0;
  }

  function safeImagePath(path) {
    return String(path || "").split("/").map(function (segment) {
      return encodeURIComponent(segment);
    }).join("/");
  }

  function showToast(message) {
    var toast = bySelector("[data-toast]");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 3200);
  }

  function productAction(product) {
    if (productCanBeAdded(product)) {
      return '<button class="product-action" type="button" data-add-to-cart="' + escapeHtml(product.id) + '">Agregar al carrito <span aria-hidden="true">+</span></button>';
    }
    return '<button class="product-action product-action-inquire" type="button" data-inquire-product="' + escapeHtml(product.id) + '">' +
      (product.available === false ? "Agotado" : "Consultar por WhatsApp") +
      ' <span aria-hidden="true">↗</span></button>';
  }

  function productCard(product, index) {
    var badge = product.featured ? '<span class="product-badge">Selección ST</span>' : "";
    var description = product.description && product.description.trim()
      ? escapeHtml(product.description)
      : "Descripción en preparación. Consulta con nuestro equipo los detalles de este producto.";
    return '<article class="product-card" style="--card-index:' + (index % 8) + '">' +
      '<a class="product-image-wrap" href="productos.html?producto=' + encodeURIComponent(product.slug) + '" aria-label="Ver detalles de ' + escapeHtml(product.name) + '">' +
      badge + '<img class="product-image" src="' + safeImagePath(product.image) + '" alt="' + escapeHtml(product.imageAlt || product.name) + '" loading="lazy" decoding="async">' +
      '<span class="product-view" aria-hidden="true">Ver producto ↗</span></a>' +
      '<div class="product-card-info"><div class="product-category">' + escapeHtml(product.category) + '<span class="availability-dot ' + (product.available === true ? "is-available" : "") + '"></span></div>' +
      '<h3><a href="productos.html?producto=' + encodeURIComponent(product.slug) + '">' + escapeHtml(product.name) + '</a></h3>' +
      '<p class="product-description">' + description + '</p>' +
      '<div class="product-card-bottom"><span class="product-price">' + productPrice(product) + '</span>' + productAction(product, false) + '</div></div></article>';
  }

  function validProduct(product) {
    return product && typeof product.id === "string" &&
      typeof product.name === "string" && typeof product.slug === "string" &&
      typeof product.category === "string" && typeof product.image === "string" &&
      (product.priceCents === null || (Number.isSafeInteger(product.priceCents) && product.priceCents > 0)) &&
      (product.available === true || product.available === false || product.available === null);
  }

  function loadProducts() {
    return fetch(config.catalogPath || "data/products.json")
      .then(function (response) {
        if (!response.ok) throw new Error("No se pudo cargar el catálogo (" + response.status + ").");
        return response.json();
      })
      .then(function (data) {
        if (!Array.isArray(data) || !data.every(validProduct)) {
          throw new Error("El catálogo contiene productos con datos inválidos.");
        }
        var ids = data.map(function (item) { return item.id; });
        if (new Set(ids).size !== ids.length) throw new Error("El catálogo contiene identificadores duplicados.");
        products = data;
        renderHomeProducts();
        setupCatalog();
        hydrateCart();
      })
      .catch(function (error) {
        console.error("Error al iniciar el catálogo:", error);
        all("[data-featured-products], [data-catalog-products]").forEach(function (container) {
          container.innerHTML = '<div class="catalog-error"><strong>No pudimos cargar el catálogo.</strong><span>Intenta recargar la página o revisa que estés ejecutando el sitio desde un servidor local.</span></div>';
        });
      });
  }

  function renderHomeProducts() {
    var container = bySelector("[data-featured-products]");
    if (!container) return;
    var featured = products.filter(function (product) { return product.featured; }).slice(0, 4);
    container.innerHTML = featured.length
      ? featured.map(productCard).join("")
      : '<p class="loading-state">Pronto encontrarás aquí productos destacados.</p>';
  }

  function setupCatalog() {
    var container = bySelector("[data-catalog-products]");
    if (!container) return;
    var categorySelect = bySelector("[data-category-filter]");
    var categories = Array.from(new Set(products.map(function (product) { return product.category; }))).sort();
    categories.forEach(function (category) {
      var option = document.createElement("option");
      option.value = category;
      option.textContent = category;
      categorySelect.appendChild(option);
    });

    var params = new URLSearchParams(window.location.search);
    var requestedCategory = params.get("categoria");
    var requestedSlug = params.get("producto");
    if (requestedCategory && categories.indexOf(requestedCategory) !== -1) categorySelect.value = requestedCategory;
    if (requestedSlug) {
      var selectedProduct = products.find(function (product) { return product.slug === requestedSlug; });
      if (selectedProduct) {
        renderProductDetail(selectedProduct);
        return;
      }
    }
    renderCatalog();

    ["input", "change"].forEach(function (eventName) {
      bySelector("[data-product-search]").addEventListener(eventName, renderCatalog);
      categorySelect.addEventListener(eventName, renderCatalog);
      bySelector("[data-sort-filter]").addEventListener(eventName, renderCatalog);
    });
    all("[data-reset-filters]").forEach(function (button) {
      button.addEventListener("click", function () {
        bySelector("[data-product-search]").value = "";
        categorySelect.value = "";
        bySelector("[data-sort-filter]").value = "featured";
        var url = new URL(window.location.href);
        url.search = "";
        window.history.replaceState({}, "", url);
        renderCatalog();
      });
    });
  }

  function renderCatalog() {
    var container = bySelector("[data-catalog-products]");
    if (!container) return;
    var term = bySelector("[data-product-search]").value.trim().toLocaleLowerCase("es");
    var category = bySelector("[data-category-filter]").value;
    var sort = bySelector("[data-sort-filter]").value;
    var filtered = products.filter(function (product) {
      return (!category || product.category === category) &&
        (!term || (product.name + " " + product.category + " " + product.description).toLocaleLowerCase("es").includes(term));
    });
    if (sort === "price-asc") {
      filtered.sort(function (a, b) { return (a.priceCents || Number.MAX_SAFE_INTEGER) - (b.priceCents || Number.MAX_SAFE_INTEGER); });
    } else if (sort === "price-desc") {
      filtered.sort(function (a, b) { return (b.priceCents || 0) - (a.priceCents || 0); });
    } else if (sort === "name") {
      filtered.sort(function (a, b) { return a.name.localeCompare(b.name, "es"); });
    } else {
      filtered.sort(function (a, b) { return Number(b.featured) - Number(a.featured); });
    }
    container.innerHTML = filtered.map(productCard).join("");
    var count = bySelector("[data-results-count]");
    if (count) count.textContent = filtered.length + (filtered.length === 1 ? " producto" : " productos");
    var noResults = bySelector("[data-no-results]");
    if (noResults) noResults.hidden = filtered.length !== 0;
  }

  function renderProductDetail(product) {
    var section = bySelector(".catalog-section");
    if (!section) return;
    var description = product.description && product.description.trim()
      ? escapeHtml(product.description)
      : "La descripción de este producto está pendiente de completar. Escríbenos para consultar sus detalles, precio y disponibilidad.";
    section.innerHTML = '<div class="product-detail"><a class="breadcrumb detail-breadcrumb" href="productos.html"><span aria-hidden="true">←</span> Volver al catálogo</a>' +
      '<div class="product-detail-grid"><div class="detail-image-wrap"><img src="' + safeImagePath(product.image) + '" alt="' + escapeHtml(product.imageAlt || product.name) + '"></div>' +
      '<div class="detail-copy"><p class="eyebrow">' + escapeHtml(product.category) + '</p><h1>' + escapeHtml(product.name) + '</h1>' +
      '<p class="detail-price">' + productPrice(product) + '</p><p class="detail-availability">' + productAvailability(product) + '</p>' +
      '<p class="detail-description">' + description + '</p><div class="detail-specs">' +
      (Array.isArray(product.specifications) && product.specifications.length
        ? '<h2>Características</h2><ul>' + product.specifications.map(function (item) { return "<li>" + escapeHtml(item) + "</li>"; }).join("") + "</ul>"
        : '<p>Las características específicas se agregarán cuando sean confirmadas por la tienda.</p>') +
      '</div>' + productAction(product, true) + '</div></div></div>';
    document.title = product.name + " | SMART TECH STORE";
    var descriptionMeta = bySelector('meta[name="description"]');
    if (descriptionMeta) descriptionMeta.content = "Consulta detalles y disponibilidad de " + product.name + " en SMART TECH STORE.";
    var canonical = bySelector('link[rel="canonical"]');
    if (canonical) canonical.href = window.location.href;
    var openGraphTitle = bySelector('meta[property="og:title"]');
    if (openGraphTitle) openGraphTitle.content = document.title;
    var openGraphDescription = bySelector('meta[property="og:description"]');
    if (openGraphDescription) openGraphDescription.content = description;

    var existingSchema = bySelector("[data-product-schema]");
    if (existingSchema) existingSchema.remove();
    if (product.description && product.description.trim() &&
        Number.isSafeInteger(product.priceCents) && product.priceCents > 0 &&
        (product.available === true || product.available === false)) {
      var schema = document.createElement("script");
      schema.type = "application/ld+json";
      schema.dataset.productSchema = "true";
      schema.textContent = JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.name,
        description: product.description,
        image: new URL(safeImagePath(product.image), window.location.href).href,
        category: product.category,
        offers: {
          "@type": "Offer",
          priceCurrency: "USD",
          price: (product.priceCents / 100).toFixed(2),
          availability: product.available
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",
          url: window.location.href
        }
      });
      document.head.appendChild(schema);
    }
  }

  function safeReadCart() {
    try {
      var saved = window.localStorage.getItem(config.cartStorageKey || "smart-tech-store-cart-v1");
      if (!saved) return [];
      var parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(function (item) {
        return item && typeof item.id === "string" && Number.isSafeInteger(item.quantity) &&
          item.quantity > 0 && item.quantity <= 99;
      }).map(function (item) {
        return { id: item.id, quantity: item.quantity };
      });
    } catch (error) {
      console.error("No se pudo leer el carrito guardado:", error);
      showToast("No pudimos recuperar el carrito guardado.");
      return [];
    }
  }

  function saveCart() {
    try {
      window.localStorage.setItem(config.cartStorageKey || "smart-tech-store-cart-v1", JSON.stringify(cart));
    } catch (error) {
      console.error("No se pudo guardar el carrito:", error);
      showToast("No se pudo guardar el carrito en este navegador.");
    }
  }

  function hydrateCart() {
    cart = safeReadCart().filter(function (item) {
      var product = products.find(function (candidate) { return candidate.id === item.id; });
      return product && productCanBeAdded(product);
    });
    saveCart();
    renderCart();
  }

  function cartCount() {
    return cart.reduce(function (sum, item) { return sum + item.quantity; }, 0);
  }

  function renderCart() {
    all("[data-cart-count]").forEach(function (node) { node.textContent = String(cartCount()); });
    var itemsContainer = bySelector("[data-cart-items]");
    if (!itemsContainer) return;
    var validItems = cart.map(function (item) {
      return { item: item, product: products.find(function (product) { return product.id === item.id; }) };
    }).filter(function (entry) { return entry.product; });
    var empty = bySelector("[data-cart-empty]");
    var summary = bySelector("[data-cart-summary]");
    if (empty) empty.hidden = validItems.length > 0;
    if (summary) summary.hidden = validItems.length === 0;
    itemsContainer.innerHTML = validItems.map(function (entry) {
      var product = entry.product;
      return '<article class="cart-item"><img src="' + safeImagePath(product.image) + '" alt="" loading="lazy"><div class="cart-item-content"><strong>' + escapeHtml(product.name) + '</strong><span>' + (hasConfirmedPrice(product) ? formatPrice(product.priceCents) : "Precio por confirmar") + '</span><div class="quantity-control"><button type="button" data-quantity="-1" data-id="' + escapeHtml(product.id) + '" aria-label="Quitar una unidad de ' + escapeHtml(product.name) + '">−</button><span>' + entry.item.quantity + '</span><button type="button" data-quantity="1" data-id="' + escapeHtml(product.id) + '" aria-label="Agregar una unidad de ' + escapeHtml(product.name) + '">+</button></div></div><button class="remove-item" type="button" data-remove-item="' + escapeHtml(product.id) + '" aria-label="Eliminar ' + escapeHtml(product.name) + '">×</button></article>';
    }).join("");
    var cents = validItems.reduce(function (sum, entry) {
      return hasConfirmedPrice(entry.product) ? sum + entry.product.priceCents * entry.item.quantity : sum;
    }, 0);
    var allPricesConfirmed = validItems.every(function (entry) { return hasConfirmedPrice(entry.product); });
    var total = bySelector("[data-cart-total]");
    if (total) total.textContent = allPricesConfirmed ? formatPrice(cents) : "A confirmar";
  }

  function addToCart(id) {
    var product = products.find(function (candidate) { return candidate.id === id; });
    if (!product || !productCanBeAdded(product)) {
      showToast("Este producto figura como agotado.");
      return;
    }
    var existing = cart.find(function (item) { return item.id === id; });
    if (existing) {
      if (existing.quantity >= 99) {
        showToast("La cantidad máxima por producto es 99.");
        return;
      }
      existing.quantity += 1;
    } else {
      cart.push({ id: id, quantity: 1 });
    }
    saveCart();
    renderCart();
    showToast(product.name + " agregado al carrito.");
  }

  function setCartOpen(open) {
    var drawer = bySelector("[data-cart-drawer]");
    var backdrop = bySelector("[data-cart-backdrop]");
    if (!drawer || !backdrop) return;
    drawer.classList.toggle("is-open", open);
    drawer.setAttribute("aria-hidden", String(!open));
    backdrop.hidden = !open;
    document.body.classList.toggle("cart-open", open);
    if (open) bySelector("[data-close-cart]").focus();
  }

  function whatsappUrl(message) {
    var number = String(config.whatsappNumber || "").replace(/\D/g, "");
    if (!number || number.length < 8) return "";
    return "https://wa.me/" + number + "?text=" + encodeURIComponent(message);
  }

  function contactWhatsApp(product) {
    var message = "Hola, " + (config.storeName || "SMART TECH STORE") + ". Quisiera consultar " + product.name + ". ¿Me pueden compartir el precio y la disponibilidad actual?";
    var url = whatsappUrl(message);
    if (!url) {
      showToast("Agrega el número comercial en js/config.js para activar WhatsApp.");
      return;
    }
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function openWhatsApp(message) {
    var url = whatsappUrl(message);
    if (!url) {
      showToast("Agrega el número comercial en js/config.js para activar WhatsApp.");
      return;
    }
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function checkout() {
    var lines = cart.map(function (item) {
      var product = products.find(function (candidate) { return candidate.id === item.id; });
      if (!product || !productCanBeAdded(product)) return null;
      if (!hasConfirmedPrice(product)) {
        return product.name + " — cantidad: " + item.quantity + " — precio: por confirmar";
      }
      var subtotal = product.priceCents * item.quantity;
      return product.name + " — " + item.quantity + " x " + formatPrice(product.priceCents) + " = " + formatPrice(subtotal);
    }).filter(Boolean);
    if (!lines.length) {
      showToast("Agrega productos con precio y disponibilidad confirmados.");
      return;
    }
    var allPricesConfirmed = cart.every(function (item) {
      var product = products.find(function (candidate) { return candidate.id === item.id; });
      return product && productCanBeAdded(product) && hasConfirmedPrice(product);
    });
    var total = cart.reduce(function (sum, item) {
      var product = products.find(function (candidate) { return candidate.id === item.id; });
      return product && productCanBeAdded(product) && hasConfirmedPrice(product)
        ? sum + product.priceCents * item.quantity
        : sum;
    }, 0);
    var message = "Hola, " + (config.storeName || "SMART TECH STORE") + ". Quisiera consultar por este pedido:\n\n" +
      lines.join("\n") + "\n\nTotal: " + (allPricesConfirmed ? formatPrice(total) : "por confirmar") +
      "\n\n¿Me pueden confirmar disponibilidad y coordinar la compra?";
    var url = whatsappUrl(message);
    if (!url) {
      showToast("Agrega el número comercial en js/config.js para activar WhatsApp.");
      return;
    }
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function init() {
    all("[data-current-year]").forEach(function (node) { node.textContent = String(new Date().getFullYear()); });
    if (!bySelector("[data-cart-drawer]")) return;
    var menuToggle = bySelector(".menu-toggle");
    if (menuToggle) {
      menuToggle.addEventListener("click", function () {
        var expanded = menuToggle.getAttribute("aria-expanded") === "true";
        menuToggle.setAttribute("aria-expanded", String(!expanded));
        bySelector(".primary-nav").classList.toggle("is-open", !expanded);
      });
    }
    loadProducts();
  }

  document.addEventListener("click", function (event) {
    var target = event.target.closest("[data-add-to-cart], [data-inquire-product], [data-open-cart], [data-close-cart], [data-cart-backdrop], [data-quantity], [data-remove-item], [data-clear-cart], [data-checkout], [data-whatsapp-link]");
    if (!target) return;
    if (target.hasAttribute("data-add-to-cart")) addToCart(target.getAttribute("data-add-to-cart"));
    if (target.hasAttribute("data-inquire-product")) {
      var product = products.find(function (item) { return item.id === target.getAttribute("data-inquire-product"); });
      if (product) contactWhatsApp(product);
    }
    if (target.hasAttribute("data-whatsapp-link")) {
      event.preventDefault();
      openWhatsApp("Hola, SMART TECH STORE. Quisiera recibir información sobre sus productos.");
    }
    if (target.hasAttribute("data-open-cart")) setCartOpen(true);
    if (target.hasAttribute("data-close-cart") || target.hasAttribute("data-cart-backdrop")) setCartOpen(false);
    if (target.hasAttribute("data-quantity")) {
      var item = cart.find(function (entry) { return entry.id === target.getAttribute("data-id"); });
      var delta = Number(target.getAttribute("data-quantity"));
      if (item && Number.isInteger(delta)) {
        item.quantity = Math.max(0, Math.min(99, item.quantity + delta));
        cart = cart.filter(function (entry) { return entry.quantity > 0; });
        saveCart();
        renderCart();
      }
    }
    if (target.hasAttribute("data-remove-item")) {
      cart = cart.filter(function (item) { return item.id !== target.getAttribute("data-remove-item"); });
      saveCart();
      renderCart();
    }
    if (target.hasAttribute("data-clear-cart")) {
      cart = [];
      saveCart();
      renderCart();
      showToast("Carrito vaciado.");
    }
    if (target.hasAttribute("data-checkout")) checkout();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") setCartOpen(false);
  });

  document.addEventListener("error", function (event) {
    if (event.target instanceof HTMLImageElement && event.target.dataset.fallbackApplied !== "true") {
      event.target.dataset.fallbackApplied = "true";
      event.target.src = imageFallback;
    }
  }, true);

  document.addEventListener("DOMContentLoaded", init);
}());
