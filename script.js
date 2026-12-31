
document.addEventListener("DOMContentLoaded", () => {

    // ===================================
    // 1. GALLERY ELEMENTS
    // ===================================

    const gallery = document.querySelector("#gallery");
    const categories = document.querySelectorAll(".gallery-category");
    const images = document.querySelectorAll("#gallery .gallery-item img");

    if (!gallery) return;

    let selectedCategory = "all";

    // ===================================
    // 2. SEARCH AND CATEGORY FILTER
    // ===================================

    const toolbar = document.createElement("div");
    toolbar.className = "gallery-toolbar";

    toolbar.innerHTML = `
        <input
            type="search"
            class="gallery-search"
            placeholder="Search images..."
            aria-label="Search images"
        >
        <div class="gallery-filters"></div>
    `;

    gallery.prepend(toolbar);

    const searchInput = toolbar.querySelector(".gallery-search");
    const filterContainer = toolbar.querySelector(".gallery-filters");

    const filterNames = ["all"];

    categories.forEach(category => {
        const heading = category.querySelector("h2");

        if (heading) {
            filterNames.push(heading.textContent.trim());
        }
    });

    filterNames.forEach(name => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "filter-btn";
        button.textContent =
            name === "all" ? "All" : name;

        button.dataset.category = name;

        if (name === "all") {
            button.classList.add("active");
        }

        filterContainer.appendChild(button);
    });

    const filterButtons = filterContainer.querySelectorAll(".filter-btn");

    function updateGallery() {
        const searchTerm = searchInput.value.toLowerCase();

        categories.forEach(category => {
            const heading = category.querySelector("h2");

            const categoryName = heading
                ? heading.textContent.trim()
                : "";

            const categoryMatches =
                selectedCategory === "all" ||
                categoryName === selectedCategory;

            const categoryImages =
                category.querySelectorAll(".gallery-item");

            let visibleCount = 0;

            categoryImages.forEach(item => {
                const img = item.querySelector("img");

                if (!img) return;

                const searchableText =
                    (img.alt + " " + img.src).toLowerCase();

                const searchMatches =
                    searchableText.includes(searchTerm);

                const shouldShow =
                    categoryMatches && searchMatches;

                item.style.display = shouldShow ? "" : "none";

                if (shouldShow) {
                    visibleCount++;
                }
            });

            category.style.display =
                categoryMatches && visibleCount > 0
                    ? ""
                    : "none";
        });
    }

    filterButtons.forEach(button => {
        button.addEventListener("click", () => {
            selectedCategory = button.dataset.category;

            filterButtons.forEach(btn => {
                btn.classList.remove("active");
            });

            button.classList.add("active");

            updateGallery();
        });
    });

    searchInput.addEventListener("input", updateGallery);


    // ===================================
    // 3. LIGHTBOX
    // ===================================

    const lightbox = document.createElement("div");
    lightbox.className = "lightbox";

    lightbox.innerHTML = `
        <button
            class="lightbox-close"
            aria-label="Close lightbox"
            type="button"
        >&times;</button>

        <button
            class="lightbox-prev"
            aria-label="Previous image"
            type="button"
        >&#10094;</button>

        <img class="lightbox-image" src="" alt="">

        <button
            class="lightbox-next"
            aria-label="Next image"
            type="button"
        >&#10095;</button>

        <p class="lightbox-caption"></p>

        <a class="lightbox-download" href="" download>
            <i class="fa-solid fa-download"></i>
            Download Image
        </a>
    `;

    document.body.appendChild(lightbox);

    const lightboxImage =
        lightbox.querySelector(".lightbox-image");

    const caption =
        lightbox.querySelector(".lightbox-caption");

    const closeButton =
        lightbox.querySelector(".lightbox-close");

    const prevButton =
        lightbox.querySelector(".lightbox-prev");

    const nextButton =
        lightbox.querySelector(".lightbox-next");

    const downloadButton =
        lightbox.querySelector(".lightbox-download");

    let currentIndex = 0;

    function getVisibleImages() {
        return Array.from(images).filter(img => {
            const item = img.closest(".gallery-item");

            return item &&
                item.style.display !== "none" &&
                item.closest(".gallery-category")?.style.display !== "none";
        });
    }

    function showImage(index) {
        const visibleImages = getVisibleImages();

        if (!visibleImages.length) return;

        currentIndex =
            (index + visibleImages.length) % visibleImages.length;

        const selectedImage = visibleImages[currentIndex];

        lightboxImage.src = selectedImage.src;
        lightboxImage.alt = selectedImage.alt;

        caption.textContent =
            selectedImage.alt || "PixelVault photograph";

        // Download button
        downloadButton.href = selectedImage.src;

        const filename = selectedImage.src.split("/").pop();

        downloadButton.setAttribute("download", filename);

        lightbox.classList.add("active");

        document.body.style.overflow = "hidden";
    }

    function closeLightbox() {
        lightbox.classList.remove("active");

        document.body.style.overflow = "";
    }

    function showNextImage() {
        showImage(currentIndex + 1);
    }

    function showPreviousImage() {
        showImage(currentIndex - 1);
    }

    images.forEach(img => {
        img.addEventListener("click", () => {
            const visibleImages = getVisibleImages();

            const index = visibleImages.indexOf(img);

            if (index !== -1) {
                showImage(index);
            }
        });
    });

    closeButton.addEventListener("click", closeLightbox);

    nextButton.addEventListener("click", showNextImage);

    prevButton.addEventListener("click", showPreviousImage);

    // Close when clicking outside the image
    lightbox.addEventListener("click", event => {
        if (event.target === lightbox) {
            closeLightbox();
        }
    });

    // Keyboard controls
    document.addEventListener("keydown", event => {
        if (!lightbox.classList.contains("active")) return;

        if (event.key === "Escape") {
            closeLightbox();
        }

        if (event.key === "ArrowRight") {
            showNextImage();
        }

        if (event.key === "ArrowLeft") {
            showPreviousImage();
        }
    });


    // ===================================
    // 4. DARK / LIGHT THEME
    // ===================================

    const themeButton = document.querySelector(".theme-toggle");

   function applyTheme(theme) {
    document.body.classList.toggle("light-mode", theme === "light");
    document.body.classList.toggle("dark-mode", theme === "dark");

    if (themeButton) {
        themeButton.innerHTML =
            theme === "light"
                ? '<i class="fa-regular fa-moon"></i>'
                : '<i class="fa-regular fa-sun"></i>';

        themeButton.setAttribute(
            "aria-label",
            theme === "light"
                ? "Switch to dark mode"
                : "Switch to light mode"
        );
    }

    localStorage.setItem("pixelvault-theme", theme);
}
    const savedTheme =
        localStorage.getItem("pixelvault-theme") || "dark";

    applyTheme(savedTheme);

    if (themeButton) {
        themeButton.addEventListener("click", () => {
            const currentTheme =
                document.body.classList.contains("light-mode")
                    ? "light"
                    : "dark";

            applyTheme(
                currentTheme === "dark" ? "light" : "dark"
            );
        });
    }

});
// ===================================
// MOBILE NAVIGATION
// ===================================

const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

if (menuToggle && navLinks) {

    menuToggle.addEventListener("click", () => {

        const isOpen = navLinks.classList.toggle("active");

        menuToggle.setAttribute("aria-expanded", isOpen);

        menuToggle.innerHTML = isOpen
            ? '<i class="fa-solid fa-xmark"></i>'
            : '<i class="fa-solid fa-bars"></i>';
    });

    navLinks.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {

            navLinks.classList.remove("active");

            menuToggle.setAttribute("aria-expanded", "false");

            menuToggle.innerHTML =
                '<i class="fa-solid fa-bars"></i>';
        });
    });
}
