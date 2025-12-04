// Add this script tag to your HTML files: <script src="translations.js"></script>

document.addEventListener('DOMContentLoaded', function () {
    const API_BASE_URL = 'http://localhost:5000/api';

    // -- LANGUAGE SWITCHER --
    const langVI = document.getElementById('lang-vi');
    const langEN = document.getElementById('lang-en');

    // Make sure elements exist before adding listeners
    if (langVI && langEN) {
        const setLanguage = (lang) => {
            // Update text content based on translations
            for (const key in translations[lang]) {
                // Check if the key is a class selector
                if (key.startsWith('.')) {
                    const elements = document.querySelectorAll(key);
                    elements.forEach(element => {
                        element.innerHTML = translations[lang][key];
                    });
                } else { // It's an ID
                    const element = document.getElementById(key);
                    // Handle input placeholder attributes
                    if (element && (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') && element.hasAttribute('placeholder')) {
                        element.setAttribute('placeholder', translations[lang][key]);
                    } else if (element) {
                        element.innerHTML = translations[lang][key];
                    }
                }
            }
            // Save language to local storage
            localStorage.setItem('language', lang);
            // Update active class on buttons
            if (lang === 'vi') {
                langVI.classList.add('active');
                langEN.classList.remove('active');
            } else {
                langEN.classList.add('active');
                langVI.classList.remove('active');
            }
            // Re-render dynamic content after language change
            renderDynamicContent();
        };

        langVI.addEventListener('click', () => setLanguage('vi'));
        langEN.addEventListener('click', () => setLanguage('en'));

        // Load saved language or default to Vietnamese
        const savedLang = localStorage.getItem('language') || 'vi';
        setLanguage(savedLang);
    }


    // -- HAMBURGER MENU --
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });
    }

    // -- DROPDOWN FOR MOBILE --
    const dropdowns = document.querySelectorAll('.nav-item.dropdown > a');
    dropdowns.forEach(dropdownAnchor => {
        dropdownAnchor.addEventListener('click', (e) => {
            if (window.innerWidth <= 1024) {
                e.preventDefault();
                const dropdown = dropdownAnchor.parentElement;
                dropdown.classList.toggle('active');
                // Close other open dropdowns
                document.querySelectorAll('.nav-item.dropdown').forEach(d => {
                    if (d !== dropdown) {
                        d.classList.remove('active');
                    }
                });
            }
        });
    });

    // -- THEME SWITCHER --
    const themeSwitcher = document.querySelector('.theme-switcher');
    const doc = document.documentElement;
    if (themeSwitcher && doc) {
        const savedTheme = localStorage.getItem('theme') || 'light';
        doc.setAttribute('data-theme', savedTheme);

        themeSwitcher.addEventListener('click', () => {
            const currentTheme = doc.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            doc.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
        });
    }

    // -- SLIDESHOW --
    let slideIndex = 0;
    let autoSlideshow;

    function showSlides() {
        let slides = document.getElementsByClassName("slide");
        if (slides.length === 0) return;

        for (let i = 0; i < slides.length; i++) {
            slides[i].style.display = "none";
        }
        slideIndex++;
        if (slideIndex > slides.length) { slideIndex = 1 }
        slides[slideIndex - 1].style.display = "block";
        autoSlideshow = setTimeout(showSlides, 5000); // Change image every 5 seconds
    }
    
    function manualSlides(n) {
        clearTimeout(autoSlideshow); // Stop auto slideshow on manual control
        let slides = document.getElementsByClassName("slide");
        if (slides.length === 0) return;

        slideIndex += n;
        if (slideIndex > slides.length) { slideIndex = 1 }
        if (slideIndex < 1) { slideIndex = slides.length }

        for (let i = 0; i < slides.length; i++) {
            slides[i].style.display = "none";
        }
        slides[slideIndex - 1].style.display = "block";
        autoSlideshow = setTimeout(showSlides, 10000); // Restart auto slideshow after 10s
    }

    // Make manualSlides function global to be accessible from onclick attribute
    if (document.querySelector('.slideshow-container')) {
        window.plusSlides = manualSlides;
        showSlides(); // Initial call only if slideshow exists
    }


    // -- CONTACT FORM SUBMISSION --
    const contactForm = document.querySelector('.contact-form');
    const contactFormMessage = document.getElementById('contact-form-message');

    if (contactForm && contactFormMessage) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault(); // Prevent default form submission

            const name = document.getElementById('contact-name-input').value;
            const email = document.getElementById('contact-email-input').value;
            const message = document.getElementById('contact-message-input').value;

            try {
                const response = await fetch(`${API_BASE_URL}/contact`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ name, email, message }),
                });

                const data = await response.json();

                if (response.ok) {
                    contactFormMessage.style.color = 'green';
                    contactFormMessage.innerHTML = data.msg || 'Message sent successfully!';
                    contactForm.reset(); // Clear the form
                } else {
                    contactFormMessage.style.color = 'red';
                    contactFormMessage.innerHTML = data.msg || 'Error sending message.';
                }
            } catch (error) {
                console.error('Error:', error);
                contactFormMessage.style.color = 'red';
                contactFormMessage.innerHTML = 'Network error or server unavailable.';
            }
        });
    }

    // -- DYNAMIC PLACES RENDERING --
    function renderPlaceItem(place, lang) {
        const name = place[`name_${lang}`] || place.name_en;
        const description = place[`description_${lang}`] || place.description_en;
        const address = place[`address_${lang}`] || place.address_en;
        const bookingText = translations[lang][`.btn-book-room`] || translations['en'][`.btn-book-room`];

        return `
            <div class="grid-item">
                <img src="${place.image_urls && place.image_urls.length > 0 ? place.image_urls[0] : 'https://via.placeholder.com/250x200?text=No+Image'}" alt="${name}">
                <div class="item-content">
                    <h3>${name}</h3>
                    <p class="item-description">${description}</p>
                    <div class="item-details">
                        ${place.price_range_min_vnd && place.price_range_max_vnd ? `<p><strong>Giá:</strong> $${place.price_range_min_usd} - $${place.price_range_max_usd} USD (~${place.price_range_min_vnd.toLocaleString('vi-VN')} - ${place.price_range_max_vnd.toLocaleString('vi-VN')} VND)</p>` : ''}
                        ${place.address_vi ? `<p><strong>Địa chỉ:</strong> ${address}</p>` : ''}
                        ${place.rating ? `<p><strong>Đánh giá:</strong> ${place.rating}/5 <i class="fas fa-star" style="color: #FFD700;"></i></p>` : ''}
                        ${place.phone_number ? `<p><strong>SĐT:</strong> ${place.phone_number}</p>` : ''}
                    </div>
                    ${place.booking_link ? `<a href="${place.booking_link}" class="btn-book-room" target="_blank">${bookingText}</a>` : ''}
                </div>
            </div>
        `;
    }

    async function fetchAndRenderPlaces(query = {}, containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;

        const currentLang = localStorage.getItem('language') || 'vi';
        const loadingMessage = translations[currentLang]['loading-places'] || translations['en']['loading-places'];
        const noPlacesMessage = translations[currentLang]['no-places-found'] || translations['en']['no-places-found'];

        container.innerHTML = `<p class="loading-message">${loadingMessage}</p>`;

        try {
            const queryString = new URLSearchParams(query).toString();
            const response = await fetch(`${API_BASE_URL}/places?${queryString}`);
            const places = await response.json();

            container.innerHTML = ''; // Clear loading message

            if (places.length === 0) {
                container.innerHTML = `<p class="no-places-message">${noPlacesMessage}</p>`;
            } else {
                places.forEach(place => {
                    container.innerHTML += renderPlaceItem(place, currentLang);
                });
            }
        } catch (error) {
            console.error('Error fetching places:', error);
            const errorMessage = translations[currentLang]['error-fetching-places'] || translations['en']['error-fetching-places'];
            container.innerHTML = `<p class="error-message">${errorMessage}</p>`;
        }
    }

    // Function to initialize dynamic content rendering on specific pages
    function renderDynamicContent() {
        // Am thuc page
        if (document.getElementById('am-thuc-grid')) {
            fetchAndRenderPlaces({ category: 'restaurant', subcategory: 'vietnamese_cuisine' }, 'am-thuc-grid');
        }
        // Nghi duong page
        if (document.getElementById('nghi-duong-grid')) {
            fetchAndRenderPlaces({ category: 'hotel' }, 'nghi-duong-grid');
        }
        // Quan an page
        if (document.getElementById('quan-an-grid')) {
            fetchAndRenderPlaces({ category: 'restaurant' }, 'quan-an-grid');
        }
        // Quan bar page
        if (document.getElementById('quan-bar-grid')) {
            fetchAndRenderPlaces({ category: 'bar' }, 'quan-bar-grid');
        }
        // Bai bien page
        if (document.getElementById('bai-bien-grid')) {
            fetchAndRenderPlaces({ category: 'beach' }, 'bai-bien-grid');
        }
        // Dia diem checkin page
        if (document.getElementById('dia-diem-checkin-grid')) {
            fetchAndRenderPlaces({ category: 'checkin_spot' }, 'dia-diem-checkin-grid');
        }
        // An Thuong Zone pages
        for (let i = 1; i <= 9; i++) {
            if (document.getElementById(`an-thuong-${i}-grid`)) {
                fetchAndRenderPlaces({ related_area: `an-thuong-${i}` }, `an-thuong-${i}-grid`);
            }
        }
        // Street pages
        if (document.getElementById('hoang-ke-viem-grid')) {
            fetchAndRenderPlaces({ related_street: 'hoang_ke_viem' }, 'hoang-ke-viem-grid');
        }
        if (document.getElementById('chau-thi-vinh-te-grid')) {
            fetchAndRenderPlaces({ related_street: 'chau_thi_vinh_te' }, 'chau-thi-vinh-te-grid');
        }
        if (document.getElementById('ngo-thi-si-grid')) {
            fetchAndRenderPlaces({ related_street: 'ngo_thi_si' }, 'ngo-thi-si-grid');
        }
    }

    // Initial render of dynamic content on page load
    renderDynamicContent();
});
